# holly-poll

holly-poll SDK

## Quick Start

```bash
npm install
npm run build
npm run test
```

## Usage

```ts
import { test } from 'holly-poll';

test('world');

```

## Scripts

- `clean` – remove the compiled `dist/` folder.
- `build` – bundle the SDK with Rollup and emit type definitions.
- `test` – run unit tests in Node via Jest.
- `prepare` – automatically invokes the build before publish.
- `release` – wraps `scripts/publish.js` to run checks and publish safely.

Publish with an optional version bump:

```bash
npm run release -- minor
```

## License

MIT © holly

