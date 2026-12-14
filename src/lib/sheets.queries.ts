import { queryOptions } from '@tanstack/react-query';
import { loadSheetWorkspace } from './sheets.functions';
export const sheetWorkspaceOptions = () => queryOptions({ queryKey: ['sheet-workspace'], queryFn: () => loadSheetWorkspace(), staleTime: 60_000, refetchOnWindowFocus: false, retry: false });
