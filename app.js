export const initialState = { error: null, result: null };

export function render(state, root = document) {
    const title = root.querySelector('#title');
    const errorBox = root.querySelector('#error');
    const resultImage = root.querySelector('#result-image');
    const resultTable = root.querySelector('#result-table');

    const hasError = state.error != null;
    const hasResult = state.result != null;
    const hasWords = hasResult && Array.isArray(state.result.words) && state.result.words.length > 0;

    title.hidden = hasError || hasResult;
    errorBox.hidden = !hasError;
    resultImage.hidden = !hasResult;
    resultTable.hidden = !hasWords;

    if (hasError) {
        errorBox.querySelector('.error-name').textContent = state.error.name;
        errorBox.querySelector('.error-message').textContent = state.error.message;
    } else {
        errorBox.querySelector('.error-name').textContent = '';
        errorBox.querySelector('.error-message').textContent = '';
    }

    const img = resultImage.querySelector('img');
    img.src = hasResult ? state.result.imageUrl : '';

    const tbody = resultTable.querySelector('tbody');
    tbody.replaceChildren();
    if (hasWords) {
        state.result.words.forEach((w, i) => {
            const tr = document.createElement('tr');
            const cells = [String(i + 1), w.piece, w.word, Number(w.score).toFixed(2)];
            cells.forEach((value) => {
                const td = document.createElement('td');
                td.textContent = value;
                tr.appendChild(td);
            });
            tbody.appendChild(tr);
        });
    }
}

export async function recognize(file) {
    const name = (file && file.name) ? file.name.toLowerCase() : '';
    if (name.includes('error') || name.includes('fail')) {
        return {
            error: {
                name: 'RecognitionError',
                message: 'Не удалось распознать изображение. Попробуйте другой файл.',
            },
            result: null,
        };
    }
    if (name.includes('empty')) {
        return {
            error: null,
            result: {
                imageUrl: 'https://picsum.photos/seed/empty/600/300',
                words: [],
            },
        };
    }
    return {
        error: null,
        result: {
            imageUrl: 'https://picsum.photos/seed/ocr/600/300',
            words: [
                { piece: 'При', word: 'Привет', score: 0.97 },
                { piece: 'мир', word: 'мир', score: 0.91 },
                { piece: '2025', word: '2025', score: 0.82 },
            ],
        },
    };
}

export function bootstrap(root = document) {
    const form = root.querySelector('#upload-form');
    if (!form) return;
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const input = form.querySelector('input[type="file"]');
        const file = input.files && input.files[0];
        if (!file) return;
        const state = await recognize(file);
        render(state, root);
    });
    render(initialState, root);
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => bootstrap());
    } else {
        bootstrap();
    }
}
