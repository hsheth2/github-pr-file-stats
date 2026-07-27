(() => {
  "use strict";

  const COUNTS_CLASS = "gh-file-tree-diff-counts";
  const TREE_LINK_SELECTOR = '[role="tree"] a[href^="#diff-"]';
  const LINE_CHANGES_PATTERN =
    /(?:Lines changed:\s*)?([\d,]+)\s+additions?\s*(?:&|,|and)\s*([\d,]+)\s+deletions?/i;

  function isFilesChangedPath(pathname) {
    return /^\/[^/]+\/[^/]+\/pull\/\d+\/(?:files|changes)(?:\/.*)?$/.test(
      pathname,
    );
  }

  function parseLineChanges(text) {
    const match = LINE_CHANGES_PATTERN.exec(text ?? "");
    if (!match) {
      return null;
    }

    return {
      additions: Number.parseInt(match[1].replaceAll(",", ""), 10),
      deletions: Number.parseInt(match[2].replaceAll(",", ""), 10),
    };
  }

  function parseSignedCount(text, sign) {
    const match = new RegExp(`\\${sign}([\\d,]+)`).exec(text ?? "");
    return match
      ? Number.parseInt(match[1].replaceAll(",", ""), 10)
      : null;
  }

  function readLineChanges(diffRoot) {
    if (!diffRoot) {
      return null;
    }

    for (const label of diffRoot.querySelectorAll("span.sr-only")) {
      const changes = parseLineChanges(label.textContent);
      if (changes) {
        return changes;
      }
    }

    // GitHub's screen-reader label is the most stable source. Keep a fallback
    // for short periods where a new diff header renders without that label.
    const header = diffRoot.querySelector("[data-diff-header-wrapper]");
    if (!header) {
      return null;
    }

    const labels = [...header.querySelectorAll('span[aria-hidden="true"]')].map(
      (element) => element.textContent?.trim() ?? "",
    );
    const additions = parseSignedCount(
      labels.find((label) => label.startsWith("+")),
      "+",
    );
    const deletions = parseSignedCount(
      labels.find((label) => label.startsWith("-")),
      "-",
    );

    return additions === null && deletions === null
      ? null
      : {
          additions: additions ?? 0,
          deletions: deletions ?? 0,
        };
  }

  function createCountsElement(doc) {
    const counts = doc.createElement("span");
    counts.className = COUNTS_CLASS;
    counts.setAttribute("aria-hidden", "true");

    const additions = doc.createElement("span");
    additions.className = `${COUNTS_CLASS}__additions`;

    const deletions = doc.createElement("span");
    deletions.className = `${COUNTS_CLASS}__deletions`;

    counts.append(additions, deletions);
    return counts;
  }

  function updateCountsElement(counts, changes) {
    const additions = counts.querySelector(`.${COUNTS_CLASS}__additions`);
    const deletions = counts.querySelector(`.${COUNTS_CLASS}__deletions`);

    const additionsHidden = changes.additions === 0;
    const additionsText = `+${changes.additions.toLocaleString("en-US")}`;
    if (additions.hidden !== additionsHidden) {
      additions.hidden = additionsHidden;
    }
    if (additions.textContent !== additionsText) {
      additions.textContent = additionsText;
    }

    const deletionsHidden = changes.deletions === 0;
    const deletionsText = `-${changes.deletions.toLocaleString("en-US")}`;
    if (deletions.hidden !== deletionsHidden) {
      deletions.hidden = deletionsHidden;
    }
    if (deletions.textContent !== deletionsText) {
      deletions.textContent = deletionsText;
    }

    const title = `${changes.additions.toLocaleString("en-US")} additions, ${changes.deletions.toLocaleString("en-US")} deletions`;
    if (counts.title !== title) {
      counts.title = title;
    }
  }

  function removeCounts(doc) {
    for (const counts of doc.querySelectorAll(`.${COUNTS_CLASS}`)) {
      counts.remove();
    }
  }

  function addCountsToFileTree(doc) {
    if (!isFilesChangedPath(new URL(doc.location.href).pathname)) {
      removeCounts(doc);
      return 0;
    }

    let rendered = 0;

    for (const link of doc.querySelectorAll(TREE_LINK_SELECTOR)) {
      const href = link.getAttribute("href");
      const diffRoot = href?.startsWith("#")
        ? doc.getElementById(href.slice(1))
        : null;
      const changes = readLineChanges(diffRoot);
      const treeItem = link.closest('[role="treeitem"]');
      let counts = treeItem?.querySelector(`.${COUNTS_CLASS}`);

      if (!changes || (changes.additions === 0 && changes.deletions === 0)) {
        counts?.remove();
        continue;
      }

      if (!counts) {
        const textContainer = link.parentElement;
        const rowContent = textContainer?.parentElement;
        if (!treeItem || !rowContent || !treeItem.contains(rowContent)) {
          continue;
        }

        counts = createCountsElement(doc);
        rowContent.append(counts);
      }

      updateCountsElement(counts, changes);
      rendered += 1;
    }

    return rendered;
  }

  function start() {
    let scheduled = false;

    const refresh = () => {
      scheduled = false;
      addCountsToFileTree(document);
    };

    const scheduleRefresh = () => {
      if (scheduled) {
        return;
      }

      scheduled = true;
      requestAnimationFrame(refresh);
    };

    const observer = new MutationObserver(scheduleRefresh);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });

    for (const eventName of [
      "pjax:end",
      "popstate",
      "soft-nav:end",
      "turbo:load",
      "turbo:render",
    ]) {
      window.addEventListener(eventName, scheduleRefresh);
    }

    scheduleRefresh();
  }

  if (typeof module === "object" && module.exports) {
    module.exports = {
      addCountsToFileTree,
      isFilesChangedPath,
      parseLineChanges,
      readLineChanges,
    };
    return;
  }

  start();
})();
