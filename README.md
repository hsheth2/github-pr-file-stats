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

## Install locally

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the cloned `github-pr-file-stats` directory.
5. Reload an open GitHub pull request's **Files changed** page.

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

## License

MIT
