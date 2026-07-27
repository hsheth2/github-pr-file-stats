# PR File Stats for GitHub

A small Chrome extension that adds Graphite-style per-file additions and
deletions to GitHub's native pull request file tree.

## Why this extension

GitHub already renders each file's line counts in the diff header. This
extension mirrors those existing values into the native file tree. It makes no
network requests, stores no data, and needs no GitHub token—even for private
repositories you can already access.

It supports both GitHub pull request diff routes:

- `/pull/<number>/files`
- `/pull/<number>/changes`

Renames without line changes do not get a `+0 -0` label.

## Install from a GitHub release

[Chrome only directly installs extensions hosted and signed by the Chrome Web
Store](https://developer.chrome.com/docs/extensions/how-to/distribute).
GitHub releases therefore require a manual developer-mode install:

1. Download the ZIP from the
   [latest GitHub release](https://github.com/hsheth2/github-pr-file-stats/releases/latest).
2. Unzip it.
3. Open `chrome://extensions`.
4. Enable **Developer mode**.
5. Click **Load unpacked** and select the unzipped directory.
6. Reload an open GitHub pull request's **Files changed** page.

## Design

The content script joins two pieces of GitHub's existing DOM by the shared
`#diff-…` anchor:

1. Each file-tree link points to a diff region.
2. The diff region exposes an accessible label such as
   `Lines changed: 7 additions & 6 deletions`.
3. The extension adds those values after the corresponding file name.

A mutation observer covers GitHub's soft navigation, filtering, and deferred
diff rendering. Inserted elements use GitHub's color variables so they follow
light, dark, and custom themes.

## Development

Run the dependency-free tests with:

```sh
npm test
```

Build the release ZIP with:

```sh
npm run package
```

## License

MIT
