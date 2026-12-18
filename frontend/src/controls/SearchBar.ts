import { GraphFilters } from '../graph/GraphFilters.js';
import { JobsTable } from './JobsTable.js';
import { countUnknownJobs } from '../graph/graphUtils.js';

/**
 * Bottom-center search bar. Owns the filtering controls (search input,
 * filter mode, clear) that previously lived in the lil-gui panel, plus a
 * button that toggles the jobs table drawer.
 */
export class SearchBar {
  private graphFilters: GraphFilters;
  private jobsTable: JobsTable;
  private searchInput!: HTMLInputElement;
  private tableButton!: HTMLButtonElement;
  private unknownBadge!: HTMLSpanElement;

  constructor(graphFilters: GraphFilters, jobsTable: JobsTable) {
    this.graphFilters = graphFilters;
    this.jobsTable = jobsTable;
    this.render();
    this.graphFilters.onDataChange(data => this.updateUnknownBadge(countUnknownJobs(data.links)));
  }

  /**
   * Show a warning badge on the Jobs Table button when any jobs are active
   * but have no execution (status 'unknown'). Counts all loaded jobs,
   * independent of the current search filter.
   */
  private updateUnknownBadge(count: number): void {
    const defaultTitle = 'Show/hide the jobs table';
    if (count === 0) {
      this.unknownBadge.hidden = true;
      this.tableButton.title = defaultTitle;
      return;
    }
    const message = `${count} job${count === 1 ? '' : 's'} with unknown status (active but no execution)`;
    this.unknownBadge.hidden = false;
    this.unknownBadge.textContent = `⚠ ${count}`;
    this.tableButton.title = `${defaultTitle}\n${message}`;
  }

  private render(): void {
    const filterState = this.graphFilters.getFilterState();

    const bar = document.createElement('div');
    bar.className = 'search-bar';

    // Search input
    this.searchInput = document.createElement('input');
    this.searchInput.type = 'text';
    this.searchInput.className = 'search-bar__input';
    this.searchInput.placeholder = 'Search jobs…';
    this.searchInput.value = filterState.searchTerm;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    this.searchInput.addEventListener('input', () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        this.graphFilters.filterGraphData(this.searchInput.value);
      }, 150);
    });

    // Filter mode select
    const modeSelect = document.createElement('select');
    modeSelect.className = 'search-bar__select';
    modeSelect.title = 'Filter Mode';
    for (const mode of ['Highlight', 'Remove']) {
      const option = document.createElement('option');
      option.value = mode;
      option.textContent = mode;
      option.selected = mode === filterState.filterMode;
      modeSelect.appendChild(option);
    }
    modeSelect.addEventListener('change', () => {
      this.graphFilters.setFilterMode(modeSelect.value as 'Remove' | 'Highlight');
      this.graphFilters.filterGraphData(this.searchInput.value);
    });

    // Clear button
    const clearButton = document.createElement('button');
    clearButton.className = 'search-bar__button';
    clearButton.textContent = 'Clear';
    clearButton.title = 'Clear All Filters';
    clearButton.addEventListener('click', () => {
      this.graphFilters.clearFilters();
      this.searchInput.value = '';
    });

    // Jobs table toggle button
    const tableButton = document.createElement('button');
    tableButton.className = 'search-bar__button';
    tableButton.textContent = 'Jobs Table';
    tableButton.title = 'Show/hide the jobs table';
    tableButton.addEventListener('click', () => {
      this.jobsTable.toggle();
    });
    this.tableButton = tableButton;

    this.unknownBadge = document.createElement('span');
    this.unknownBadge.className = 'search-bar__warning-badge';
    this.unknownBadge.hidden = true;
    tableButton.appendChild(this.unknownBadge);

    bar.appendChild(this.searchInput);
    bar.appendChild(modeSelect);
    bar.appendChild(clearButton);
    bar.appendChild(tableButton);

    document.body.appendChild(bar);
  }
}
