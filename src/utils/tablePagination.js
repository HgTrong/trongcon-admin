/** Ant Design 5: handle page/size via Table.onChange when action is paginate */
export function applyTablePagination(pagination, setPage, setLimit) {
  if (pagination?.current != null) {
    setPage(pagination.current);
  }
  if (pagination?.pageSize != null) {
    setLimit(pagination.pageSize);
  }
}

function normalizeSorter(sorter) {
  if (Array.isArray(sorter)) {
    return sorter[0] || null;
  }
  return sorter || null;
}

/**
 * Table.onChange handler for server-side list pages.
 * Must check extra.action — sorter is still present when paginating.
 */
export function createTableChangeHandler({
  setPage,
  setLimit,
  setOrderBy,
  setOrderDir,
  sortField = 'id',
  allowedSortFields,
  simpleSort = false,
}) {
  return (pagination, _filters, sorter, extra) => {
    if (extra?.action === 'paginate') {
      applyTablePagination(pagination, setPage, setLimit);
      return;
    }

    if (extra?.action !== 'sort') {
      return;
    }

    const activeSorter = normalizeSorter(sorter);
    const field = activeSorter?.field;
    if (!field) {
      return;
    }

    const allowed = allowedSortFields || [sortField];
    if (!allowed.includes(field)) {
      return;
    }

    if (simpleSort) {
      setOrderBy(field);
      setOrderDir(activeSorter.order === 'ascend' ? 'ASC' : 'DESC');
    } else if (activeSorter.order === 'ascend') {
      setOrderBy(field);
      setOrderDir('ASC');
    } else if (activeSorter.order === 'descend') {
      setOrderBy(field);
      setOrderDir('DESC');
    } else {
      setOrderBy(field);
      setOrderDir((prev) => (prev === 'DESC' ? 'ASC' : 'DESC'));
    }
    setPage(1);
  };
}
