import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "./ui/combobox";

interface LanguageItem {
  code: string;
  name: string;
}

interface LanguageSelectorProps {
  languages: Record<string, string>;
  value: string | null;
  onValueChange: (value: string | null) => void;
  disabled?: boolean;
}

export function LanguageSelector({
  languages,
  value,
  onValueChange,
  disabled = false,
}: LanguageSelectorProps) {
  const items: LanguageItem[] = Object.entries(languages).map(([code, name]) => ({
    code,
    name,
  }));

  const selectedValue = items.find((item) => item.code === value) ?? null;

  return (
    <Combobox
      items={items}
      value={selectedValue}
      onValueChange={(item) => onValueChange(item?.code ?? null)}
      itemToStringLabel={(item) => item.name}
      itemToStringValue={(item) => item.code}
      isItemEqualToValue={(a, b) => a.code === b.code}
      disabled={disabled}
    >
      <ComboboxInput
        className="glass-panel hover:border-palworld-gold/50 focus:border-palworld-gold focus:ring-palworld-gold/30 flex w-full items-center justify-between rounded-lg px-2 py-6 text-start transition-all duration-200 focus:ring-1"
        placeholder="Select a language"
      />
      <ComboboxContent className="glass-panel w-full rounded-lg">
        <ComboboxEmpty>No languages found.</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem
              className="data-selected:bg-palworld-gold/20 data-selected:text-palworld-gold data-highlighted:bg-palworld-gold/15 data-highlighted:text-palworld-gold hover:bg-palworld-gold/10 hover:text-palworld-gold cursor-pointer rounded-lg px-4 py-2.5 transition-colors duration-150"
              key={item.code}
              value={item}
            >
              {item.name}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
