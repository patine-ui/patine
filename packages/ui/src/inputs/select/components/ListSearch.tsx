import { SearchInput } from '@/core/components/SearchInput';
import { useListField } from '@/inputs/select/hooks/useListNav';
import type { ListSearchProps } from '@/inputs/select/select.types';

/** The search field over a list. On its own, so moving through the rows draws it again and not the list a second time. */
export const ListSearch = ({ nav, ...field }: ListSearchProps) => <SearchInput {...field} inputProps={useListField(nav)} />;
