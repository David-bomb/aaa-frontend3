// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, recognize, initialState } from './app.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(__dirname, 'index.html'), 'utf8');
const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
const bodyHtml = bodyMatch ? bodyMatch[1] : html;

beforeEach(() => {
    document.body.innerHTML = bodyHtml;
});

const sel = (id) => document.querySelector(id);

describe('правила видимости', () => {
    it('начальное состояние: видно только заглавие', () => {
        render(initialState);
        expect(sel('#title').hidden).toBe(false);
        expect(sel('#error').hidden).toBe(true);
        expect(sel('#result-image').hidden).toBe(true);
        expect(sel('#result-table').hidden).toBe(true);
    });

    it('ошибка: блок ошибки виден, заглавие скрыто, имя жирным', () => {
        render({
            error: { name: 'ValueError', message: 'Bad input' },
            result: null,
        });
        const errorBox = sel('#error');
        expect(errorBox.hidden).toBe(false);
        expect(sel('#title').hidden).toBe(true);
        expect(sel('#result-image').hidden).toBe(true);
        expect(sel('#result-table').hidden).toBe(true);
        expect(errorBox.querySelector('.error-name').tagName).toBe('STRONG');
        expect(errorBox.querySelector('.error-name').textContent).toBe('ValueError');
        expect(errorBox.querySelector('.error-message').textContent).toBe('Bad input');
    });

    it('ошибка отрисовывается над формой', () => {
        render({
            error: { name: 'E', message: 'm' },
            result: null,
        });
        const errorBox = sel('#error');
        const form = sel('#upload-form');
        const order = errorBox.compareDocumentPosition(form);
        expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('результат со словами: видны картинка и таблица, заглавие скрыто', () => {
        const words = [
            { piece: 'При', word: 'Привет', score: 0.97 },
            { piece: 'мир', word: 'мир', score: 0.91 },
        ];
        render({
            error: null,
            result: { imageUrl: 'https://example.com/img.jpg', words },
        });
        expect(sel('#title').hidden).toBe(true);
        expect(sel('#error').hidden).toBe(true);
        expect(sel('#result-image').hidden).toBe(false);
        expect(sel('#result-table').hidden).toBe(false);
        expect(sel('#result-image img').getAttribute('src')).toBe('https://example.com/img.jpg');
        const rows = sel('#result-table tbody').querySelectorAll('tr');
        expect(rows).toHaveLength(2);
        const firstCells = rows[0].querySelectorAll('td');
        expect(firstCells[0].textContent).toBe('1');
        expect(firstCells[1].textContent).toBe('При');
        expect(firstCells[2].textContent).toBe('Привет');
        expect(firstCells[3].textContent).toBe('0.97');
    });

    it('результат без слов: картинка видна, таблица скрыта', () => {
        render({
            error: null,
            result: { imageUrl: 'https://example.com/empty.jpg', words: [] },
        });
        expect(sel('#title').hidden).toBe(true);
        expect(sel('#result-image').hidden).toBe(false);
        expect(sel('#result-table').hidden).toBe(true);
    });

    it('переключение состояний', () => {
        render({ error: { name: 'E', message: 'm' }, result: null });
        expect(sel('#error').hidden).toBe(false);

        render({
            error: null,
            result: { imageUrl: 'x', words: [{ piece: 'a', word: 'a', score: 0.5 }] },
        });
        expect(sel('#error').hidden).toBe(true);
        expect(sel('#result-table').hidden).toBe(false);

        render(initialState);
        expect(sel('#title').hidden).toBe(false);
        expect(sel('#result-image').hidden).toBe(true);
        expect(sel('#result-table').hidden).toBe(true);
    });
});

describe('recognize (mock)', () => {
    it('возвращает ошибку для файлов с "error" в имени', async () => {
        const state = await recognize({ name: 'photo-error.jpg' });
        expect(state.error).not.toBeNull();
        expect(state.result).toBeNull();
    });

    it('возвращает результат с непустым списком слов по умолчанию', async () => {
        const state = await recognize({ name: 'doc.jpg' });
        expect(state.error).toBeNull();
        expect(state.result.words.length).toBeGreaterThan(0);
    });

    it('возвращает пустой результат для имени с "empty"', async () => {
        const state = await recognize({ name: 'empty.jpg' });
        expect(state.error).toBeNull();
        expect(state.result.words).toHaveLength(0);
    });
});
