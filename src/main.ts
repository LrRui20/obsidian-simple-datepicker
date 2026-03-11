import { App, Plugin, setIcon, Modal } from 'obsidian';
import { ViewPlugin, WidgetType, Decoration, DecorationSet, EditorView, ViewUpdate } from "@codemirror/view";
import { syntaxTree } from "@codemirror/language";

interface DateMatch {
    from: number;
    to: number;
    value: string;
}

class CalendarWidget extends WidgetType {
    constructor(private dateMatch: DateMatch) {
        super();
    }

    toDOM(): HTMLElement {
        const span = document.createElement('span');
        span.className = 'simple-date-icon';
        span.dataset.from = this.dateMatch.from.toString();
        span.dataset.to = this.dateMatch.to.toString();
        span.dataset.value = this.dateMatch.value;
        span.setAttribute('aria-label', 'Click to change date');
        setIcon(span, 'calendar');
        return span;
    }

    ignoreEvent(): boolean {
        return false;
    }

    eq(other: WidgetType): boolean {
        if (other instanceof CalendarWidget) {
            return this.dateMatch.from === other.dateMatch.from &&
                   this.dateMatch.to === other.dateMatch.to &&
                   this.dateMatch.value === other.dateMatch.value;
        }
        return false;
    }
}

class DatepickerCMPlugin implements ViewUpdate {
    private view: EditorView;
    private dates: DateMatch[] = [];
    decorations: DecorationSet;
    // Track the currently open date picker container to support outside-click dismissal
    private activeDatePickerContainer?: HTMLElement;

    constructor(view: EditorView) {
        this.view = view;
        this.dates = this.getVisibleDates(view);
        this.decorations = this.createDecorations();
    }

    private getDateRegex(): RegExp {
        return /\d{4}-\d{2}-\d{2}/g;
    }

    private isInCodeblock(view: EditorView, position: number): boolean {
        const tree = syntaxTree(view.state);
        let node: any = tree.resolve(position);

        while (node) {
            if (node.name === 'FencedCode' ||
                node.name === 'CodeBlock' ||
                node.name === 'InlineCode' ||
                node.name.includes('Code')) {
                return true;
            }
            node = node.parent;
        }
        return false;
    }

    private getVisibleDates(view: EditorView): DateMatch[] {
        const dateMatches: DateMatch[] = [];
        const regex = this.getDateRegex();
        const docText = view.state.doc.toString();
        
        let match: RegExpExecArray | null;
        while ((match = regex.exec(docText)) !== null) {
            const matchStart = match.index;
            const matchEnd = matchStart + match[0].length;

            if (this.isInCodeblock(view, matchStart)) continue;

            if (dateMatches.some(m =>
                matchStart >= m.from && matchEnd <= m.to)) {
                continue;
            }

            dateMatches.push({
                from: matchStart,
                to: matchEnd,
                value: match[0]
            });
        }

        return dateMatches;
    }

    private createDecorations(): DecorationSet {
        const widgets: any[] = [];

        for (const date of this.dates) {
            const widget = Decoration.widget({
                widget: new CalendarWidget(date),
                side: -1
            });
            widgets.push(widget.range(date.from));
        }

        return Decoration.set(widgets, true);
    }

    update(update: ViewUpdate): void {
        this.view = update.view;

        if (update.docChanged || update.geometryChanged || update.viewportChanged) {
            this.dates = this.getVisibleDates(update.view);
            this.decorations = this.createDecorations();
        }
    }

    destroy(): void {
    }
}

const datepickerPlugin = ViewPlugin.fromClass(DatepickerCMPlugin, {
    decorations: v => v.decorations
});

function isValidDate(dateStr: string): boolean {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateStr)) return false;
    const date = new Date(dateStr);
    return !isNaN(date.getTime());
}

export default class SimpleDatePickerPlugin extends Plugin {
    async onload(): Promise<void> {
        this.registerEditorExtension(datepickerPlugin);
        this.loadStyles();
        
        this.registerDomEvent(document, 'mousedown', (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (!target.matches('.simple-date-icon, .simple-date-icon *')) return;
            
            const from = parseInt(target.dataset.from || '0');
            const to = parseInt(target.dataset.to || '0');
            const value = target.dataset.value || '';
            
            const editor = this.app.workspace.activeEditor?.editor;
            if (!editor) return;
            const cmView = (editor as any).cm as EditorView;
            if (!cmView) return;
            
            e.preventDefault();
            e.stopPropagation();
            
            this.openDatePicker(cmView, from, to, value);
        });
        
        console.log('Simple Date Picker loaded');
    }

    onunload(): void {
        console.log('Simple Date Picker unloaded');
    }

    private openDatePicker(view: EditorView, from: number, to: number, currentValue: string): void {
        // If a date picker is already open, close it before opening a new one
        if (this.activeDatePickerContainer && this.activeDatePickerContainer.parentElement) {
            this.activeDatePickerContainer.remove();
            this.activeDatePickerContainer = undefined;
        }
        // Try to anchor popup to the calendar icon if available; fallback to old behavior
        let pos = view.coordsAtPos(from);
        
        if (!pos) {
            pos = view.coordsAtPos(from + 1);
        }
        
        if (!pos) {
            pos = view.coordsAtPos(Math.max(0, from - 1));
        }
        
        if (!pos) {
            const line = view.state.doc.lineAt(from);
            pos = view.coordsAtPos(line.from);
        }
        
        if (!pos) return;

        const container = document.createElement('div');
        container.className = 'simple-datepicker-container';
        // Use fixed positioning anchored to the calendar icon if possible
        container.style.position = 'fixed';
        container.style.zIndex = '1000';

        const input = document.createElement('input');
        input.type = 'date';
        input.className = 'simple-datepicker-input';

        if (isValidDate(currentValue)) {
            input.value = currentValue;
        }

        container.appendChild(input);

        // Attempt to anchor to the icon element
        const iconEl = document.querySelector(`.simple-date-icon[data-from='${from}'][data-to='${to}']`) as HTMLElement | null;
        let left = 0;
        let top = 0;
        if (iconEl && iconEl.getBoundingClientRect) {
            const rect = iconEl.getBoundingClientRect();
            left = rect.left + window.scrollX;
            top = rect.bottom + window.scrollY + 4; // below the icon
        } else {
            // Fallback to previous positioning relative to the text position
            left = pos.left;
            top = pos.bottom + 4;
            // Keep within viewport as best effort
            if (left + 200 > window.innerWidth) left = window.innerWidth - 210;
        }
        container.style.left = `${left}px`;
        container.style.top = `${top}px`;

        // Attach to body to avoid clipping inside editor scroll containers
        document.body.appendChild(container);
        this.activeDatePickerContainer = container;
        
        // Outside-click handling: close picker when user clicks outside container or icon
        const outsideHandler = (ev: MouseEvent) => {
            const target = ev.target as HTMLElement;
            if (!container.contains(target) && target !== container) {
                // If the click is outside, dismiss picker
                container.remove();
                document.removeEventListener('mousedown', outsideHandler);
                this.activeDatePickerContainer = undefined;
                view.focus();
            }
        };
        // Bind outside-click handler and ensure it's removed on close
        document.addEventListener('mousedown', outsideHandler);
        input.focus();
        setTimeout(() => input.showPicker?.(), 50);

        let submitted = false;
        let closed = false;

        const close = () => {
            if (closed) return;
            closed = true;
            container.remove();
            // cleanup outside-click listener
            document.removeEventListener('mousedown', outsideHandler);
            this.activeDatePickerContainer = undefined;
            view.focus();
        };

        const submit = () => {
            if (submitted || closed) return;
            submitted = true;
            if (input.value && input.value !== currentValue) {
                view.dispatch({ changes: { from, to, insert: input.value } });
            }
            close();
        };

        input.addEventListener('change', () => submit());
        input.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter') {
                ev.preventDefault();
                submit();
            } else if (ev.key === 'Escape') {
                ev.preventDefault();
                close();
            }
        });

        setTimeout(() => {
            (input as HTMLInputElement).showPicker?.();
        }, 50);
    }

    private loadStyles(): void {
        const styleId = 'simple-date-picker-styles';
        if (document.getElementById(styleId)) return;
        
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
.simple-date-icon {
    cursor: pointer;
    opacity: 0.5;
    margin-right: 4px;
    vertical-align: middle;
    display: inline-flex;
    align-items: center;
}
.simple-date-icon:hover {
    opacity: 1;
}
.simple-date-icon svg {
    width: 14px;
    height: 14px;
}
.simple-datepicker-container {
    position: absolute;
    z-index: 1000;
    background: var(--background-primary);
    border: 1px solid var(--border-color);
    border-radius: 4px;
    padding: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}
.simple-datepicker-input {
    background: var(--background-primary);
    color: var(--text-normal);
    border: 1px solid var(--border-color);
    border-radius: 4px;
    padding: 4px 8px;
    font-size: 14px;
    outline: none;
}
.simple-datepicker-input:focus {
    border-color: var(--accent-color);
}
        `;
        document.head.appendChild(style);
    }
}
