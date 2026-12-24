import { useListField } from '@/inputs/select/hooks/useListNav';
import type { ListSearchProps } from '@/inputs/select/select.types';
import { SearchInput } from '@/overlays/sheet/components/SearchInput';

/** The search field over a list. On its own, so moving through the rows draws it again and not the list a second time. */
export const ListSearch = ({ nav, ...field }: ListSearchProps) => <SearchInput {...field} inputProps={useListField(nav)} />;
