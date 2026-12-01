export function queryElement<T extends Element>(
    selector: string,
    root: ParentNode = document
): T | null {
    return root.querySelector<T>(selector);
}

export function element<T extends Element>(root: ParentNode, selector: string): T {
    const match = root.querySelector<T>(selector);
    if (!match) {
        throw new Error(`Missing element: ${selector}`);
    }
    return match;
}

export function cloneTemplate<T extends HTMLElement>(id: string): T {
    const template = element<HTMLTemplateElement>(document, `#${id}`);
    const content = template.content.firstElementChild;
    if (!(content instanceof HTMLElement)) {
        throw new Error(`Empty template: ${id}`);
    }
    return content.cloneNode(true) as T;
}

export function setText(root: ParentNode, selector: string, value: string): void {
    element(root, selector).textContent = value;
}
