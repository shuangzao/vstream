"use client";
import styled from "@emotion/styled";
import {
  Button as AriaButton,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  Popover as AriaPopover,
  Select as AriaSelect,
  SelectValue as AriaSelectValue,
  type Key,
} from "react-aria-components";
import {
  Children,
  isValidElement,
  type ChangeEvent,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
} from "react";
import { Check, ChevronDown } from "lucide-react";
import { fieldCss, syntheticChange } from "./shared";

interface OptionItem {
  id: string;
  label: ReactNode;
  isDisabled?: boolean;
}
const StyledSelect = styled(AriaSelect)`
  display: inline-block;
  min-width: 180px;
`;
const SelectTrigger = styled(AriaButton)`
  ${(p) => fieldCss(p.theme)}
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  text-align: left;
  border-radius: ${(p) => p.theme.radius.pill};
  svg {
    flex: none;
    color: ${(p) => p.theme.colors.muted};
    transition: transform ${(p) => p.theme.transition};
  }
  &[data-hovered] {
    border-color: ${(p) => p.theme.colors.borderStrong};
    background: ${(p) => p.theme.colors.surfaceHover};
  }
  &[data-pressed] {
    transform: scale(0.99);
  }
  &[data-focus-visible] {
    outline: none;
    border-color: ${(p) => p.theme.colors.accent};
    box-shadow: 0 0 0 3px ${(p) => p.theme.colors.focusRing};
  }
  &[aria-expanded="true"] svg {
    transform: rotate(180deg);
  }
  &[data-disabled] {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;
export const StyledPopover = styled(AriaPopover)`
  background: ${(p) => p.theme.colors.surface};
  color: ${(p) => p.theme.colors.text};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radius.md};
  box-shadow: ${(p) => p.theme.shadowLg};
  padding: 6px;
  min-width: var(--trigger-width);
  max-height: 320px;
  overflow: auto;
  z-index: 80;
  &[data-entering] {
    animation: vstream-pop-in 160ms cubic-bezier(0.2, 0, 0, 1);
  }
  &[data-exiting] {
    animation: vstream-pop-out 120ms ease-in;
  }
  @keyframes vstream-pop-in {
    from {
      opacity: 0;
      transform: translateY(-6px) scale(0.98);
    }
  }
  @keyframes vstream-pop-out {
    to {
      opacity: 0;
      transform: translateY(-4px) scale(0.98);
    }
  }
`;
const StyledListBox = styled(AriaListBox)`
  outline: none;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;
const StyledListBoxItem = styled(AriaListBoxItem)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 9px;
  cursor: pointer;
  outline: none;
  transition: background ${(p) => p.theme.transition};
  &[data-focused] {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
  &[data-selected] {
    font-weight: 600;
    color: ${(p) => p.theme.colors.accent};
    background: ${(p) => p.theme.colors.accentSoft};
  }
  &[data-disabled] {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "onChange"> {
  onChange?: (e: ChangeEvent<HTMLSelectElement>) => void;
  ref?: Ref<HTMLSelectElement>;
  style?: CSSProperties;
}
export function Select(props: SelectProps) {
  const {
    name,
    value,
    defaultValue,
    onChange,
    required,
    disabled,
    id,
    children,
    style,
    className,
    ...rest
  } = props;
  const items: OptionItem[] = Children.toArray(children)
    .filter(isValidElement)
    .map((child) => {
      const el = child as ReactElement<{
        value?: string | number;
        disabled?: boolean;
        children?: ReactNode;
      }>;
      return {
        id: String(el.props.value ?? ""),
        label: el.props.children,
        isDisabled: el.props.disabled,
      };
    });
  return (
    <StyledSelect
      id={id}
      name={name}
      selectedKey={value === undefined ? undefined : String(value)}
      defaultSelectedKey={defaultValue === undefined ? undefined : String(defaultValue)}
      onSelectionChange={
        onChange
          ? (key: Key | null) => onChange(syntheticChange(name, String(key ?? "")))
          : undefined
      }
      isRequired={required}
      isDisabled={disabled}
      aria-label={rest["aria-label"] ?? "Pilih"}
      style={style}
      className={className}
    >
      <SelectTrigger>
        <AriaSelectValue />
        <ChevronDown size={16} aria-hidden />
      </SelectTrigger>
      <StyledPopover>
        <StyledListBox>
          {items.map((item) => (
            <StyledListBoxItem
              key={item.id}
              id={item.id}
              textValue={typeof item.label === "string" ? item.label : item.id}
              isDisabled={item.isDisabled}
            >
              {({ isSelected }) => (
                <>
                  <span>{item.label}</span>
                  {isSelected ? <Check size={16} aria-hidden /> : null}
                </>
              )}
            </StyledListBoxItem>
          ))}
        </StyledListBox>
      </StyledPopover>
    </StyledSelect>
  );
}
