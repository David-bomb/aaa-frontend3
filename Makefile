.PHONY: install lint test clean

install:
	npm install

lint:
	npx eslint app.js app.test.js
	npx html-validate index.html

test:
	npx vitest run

clean:
	rm -rf node_modules
