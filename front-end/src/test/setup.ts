import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeAll, afterAll } from 'vitest';
import { server } from './mocks/server';

// Start server before all tests
beforeAll(() => server.listen());

// Reset handlers after each test
afterEach(() => {
    server.resetHandlers();
    cleanup();
});

// Clean up after all tests
afterAll(() => server.close());

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
    constructor() { }
    disconnect() { }
    observe() { }
    unobserve() { }
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
    constructor() { }
    disconnect() { }
    observe() { }
    unobserve() { }
};

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});

// Mock URL.createObjectURL
global.URL.createObjectURL = vi.fn(() => 'mock-url');
global.URL.revokeObjectURL = vi.fn();

// Mock framer-motion to avoid jsdom compatibility issues
vi.mock('framer-motion', () => ({
    motion: {
        div: 'div',
        button: 'button',
        img: 'img',
        span: 'span',
        p: 'p',
        h1: 'h1',
        h2: 'h2',
        h3: 'h3',
        h4: 'h4',
        h5: 'h5',
        h6: 'h6',
        section: 'section',
        article: 'article',
        header: 'header',
        footer: 'footer',
        nav: 'nav',
        main: 'main',
        aside: 'aside',
        form: 'form',
        input: 'input',
        textarea: 'textarea',
        select: 'select',
        option: 'option',
        label: 'label',
        fieldset: 'fieldset',
        legend: 'legend',
        ul: 'ul',
        ol: 'ol',
        li: 'li',
        dl: 'dl',
        dt: 'dt',
        dd: 'dd',
        table: 'table',
        thead: 'thead',
        tbody: 'tbody',
        tfoot: 'tfoot',
        tr: 'tr',
        th: 'th',
        td: 'td',
        caption: 'caption',
        col: 'col',
        colgroup: 'colgroup',
        a: 'a',
        em: 'em',
        strong: 'strong',
        small: 'small',
        s: 's',
        cite: 'cite',
        q: 'q',
        dfn: 'dfn',
        abbr: 'abbr',
        time: 'time',
        code: 'code',
        var: 'var',
        samp: 'samp',
        kbd: 'kbd',
        sub: 'sub',
        sup: 'sup',
        i: 'i',
        b: 'b',
        u: 'u',
        mark: 'mark',
        ruby: 'ruby',
        rt: 'rt',
        rp: 'rp',
        bdi: 'bdi',
        bdo: 'bdo',
        span: 'span',
        br: 'br',
        wbr: 'wbr',
        ins: 'ins',
        del: 'del',
        figure: 'figure',
        figcaption: 'figcaption',
        details: 'details',
        summary: 'summary',
        menu: 'menu',
        menuitem: 'menuitem',
        dialog: 'dialog',
        slot: 'slot',
        template: 'template',
        canvas: 'canvas',
        map: 'map',
        area: 'area',
        audio: 'audio',
        video: 'video',
        source: 'source',
        track: 'track',
        embed: 'embed',
        object: 'object',
        param: 'param',
        iframe: 'iframe',
        picture: 'picture',
        portal: 'div',
        AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    },
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    useAnimation: () => ({
        start: vi.fn(),
        stop: vi.fn(),
        set: vi.fn(),
    }),
    useMotionValue: (value: any) => ({ get: () => value, set: vi.fn() }),
    useTransform: (value: any, inputRange: any[], outputRange: any[]) => value,
    useSpring: (value: any) => value,
    useVelocity: (value: any) => value,
    useAcceleration: (value: any) => value,
    useScroll: () => ({
        scrollX: { get: () => 0 },
        scrollY: { get: () => 0 },
        scrollXProgress: { get: () => 0 },
        scrollYProgress: { get: () => 0 },
    }),
    useViewportScroll: () => ({
        scrollX: { get: () => 0 },
        scrollY: { get: () => 0 },
        scrollXProgress: { get: () => 0 },
        scrollYProgress: { get: () => 0 },
    }),
    useElementScroll: () => ({
        scrollX: { get: () => 0 },
        scrollY: { get: () => 0 },
        scrollXProgress: { get: () => 0 },
        scrollYProgress: { get: () => 0 },
    }),
    useDragControls: () => ({
        start: vi.fn(),
        cancel: vi.fn(),
        end: vi.fn(),
    }),
    useAnimationControls: () => ({
        start: vi.fn(),
        stop: vi.fn(),
        set: vi.fn(),
        sequence: vi.fn(),
        stop: vi.fn(),
    }),
    usePresence: () => [true, vi.fn()],
    useReducedMotion: () => false,
    useInView: () => true,
    useIsPresent: () => true,
    useCycle: (values: any[]) => [values[0], vi.fn()],
    useMotionValueEvent: vi.fn(),
    useMotionValue: (value: any) => ({ get: () => value, set: vi.fn() }),
    useTransform: (value: any, inputRange: any[], outputRange: any[]) => value,
    useSpring: (value: any) => value,
    useVelocity: (value: any) => value,
    useAcceleration: (value: any) => value,
    useScroll: () => ({
        scrollX: { get: () => 0 },
        scrollY: { get: () => 0 },
        scrollXProgress: { get: () => 0 },
        scrollYProgress: { get: () => 0 },
    }),
    useViewportScroll: () => ({
        scrollX: { get: () => 0 },
        scrollY: { get: () => 0 },
        scrollXProgress: { get: () => 0 },
        scrollYProgress: { get: () => 0 },
    }),
    useElementScroll: () => ({
        scrollX: { get: () => 0 },
        scrollY: { get: () => 0 },
        scrollXProgress: { get: () => 0 },
        scrollYProgress: { get: () => 0 },
    }),
    useDragControls: () => ({
        start: vi.fn(),
        cancel: vi.fn(),
        end: vi.fn(),
    }),
    useAnimationControls: () => ({
        start: vi.fn(),
        stop: vi.fn(),
        set: vi.fn(),
        sequence: vi.fn(),
        stop: vi.fn(),
    }),
    usePresence: () => [true, vi.fn()],
    useReducedMotion: () => false,
    useInView: () => true,
    useIsPresent: () => true,
    useCycle: (values: any[]) => [values[0], vi.fn()],
    useMotionValueEvent: vi.fn(),
}));

// Mock AbortController and AbortSignal
global.AbortController = class AbortController {
    signal = new AbortSignal();
    abort = vi.fn();
};

global.AbortSignal = class AbortSignal {
    aborted = false;
    reason = undefined;
    onabort = null;

    addEventListener = vi.fn();
    removeEventListener = vi.fn();
    dispatchEvent = vi.fn();

    throwIfAborted = vi.fn();

    static abort(reason?: any) {
        const signal = new AbortSignal();
        signal.aborted = true;
        signal.reason = reason;
        return signal;
    }

    static timeout(delay: number) {
        const signal = new AbortSignal();
        setTimeout(() => {
            signal.aborted = true;
            signal.reason = new Error('Timeout');
        }, delay);
        return signal;
    }
};