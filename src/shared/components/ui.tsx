"use client";
/**
 * Primitif UI VStream berbasis React Aria Components (aksesibilitas, keyboard
 * navigation, fokus) dengan styling Emotion + design tokens.
 * API komponen dipertahankan kompatibel dengan pemakaian yang sudah ada
 * (props HTML biasa: onClick, onChange event, <option>, register RHF, dst).
 */
import styled from "@emotion/styled";
import {
  Button as AriaButton,
  Checkbox as AriaCheckbox,
  Dialog as AriaDialog,
  Heading as AriaHeading,
  Input as AriaInput,
  Label as AriaLabel,
  Link as AriaLink,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuTrigger as AriaMenuTrigger,
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
  Popover as AriaPopover,
  SearchField as AriaSearchField,
  Select as AriaSelect,
  SelectValue as AriaSelectValue,
  Switch as AriaSwitch,
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
  TextArea as AriaTextArea,
  TextField as AriaTextField,
  ToggleButton as AriaToggleButton,
  Tooltip as AriaTooltip,
  TooltipTrigger as AriaTooltipTrigger,
  type Key,
} from "react-aria-components";
import {
  Children,
  isValidElement,
  type ChangeEvent,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { Check, ChevronDown, Inbox, Loader2, X } from "lucide-react";

/* ---------------------------------- Button --------------------------------- */

type ButtonVariant = "primary" | "ghost" | "danger";
export interface ButtonProps {
  variant?: ButtonVariant;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  isPending?: boolean;
  onClick?: () => void;
  onPress?: () => void;
  children?: ReactNode;
  style?: CSSProperties;
  className?: string;
  id?: string;
  name?: string;
  title?: string;
  "aria-label"?: string;
  "aria-pressed"?: boolean | "true" | "false";
  "aria-describedby"?: string;
}
const buttonCss = (p: {
  theme: {
    colors: { border: string; danger: string; accent: string; text: string; accentText: string };
    radius: { pill: string };
    transition: string;
  };
  variant?: ButtonVariant;
}) => `
  display: inline-flex; align-items: center; gap: 8px; justify-content: center;
  border: 1px solid ${p.variant === "ghost" ? p.theme.colors.border : "transparent"};
  background: ${p.variant === "danger" ? p.theme.colors.danger : p.variant === "ghost" ? "transparent" : p.theme.colors.accent};
  color: ${p.variant === "ghost" ? p.theme.colors.text : p.theme.colors.accentText};
  padding: 10px 18px; border-radius: ${p.theme.radius.pill};
  cursor: pointer; font-weight: 500; font: inherit;
  transition: opacity ${p.theme.transition};
  &[data-hovered] { opacity: 0.88; }
  &[data-pressed] { opacity: 0.78; }
  &[data-disabled] { opacity: 0.5; cursor: not-allowed; }
  &[data-focus-visible] { outline: 2px solid ${p.theme.colors.accent}; outline-offset: 2px; }
  &[data-selected] { background: ${p.theme.colors.accent}; color: ${p.theme.colors.accentText}; border-color: transparent; }
`;
const StyledAriaButton = styled(AriaButton)<{ variant?: ButtonVariant }>`
  ${(p) => buttonCss(p)}
`;
const StyledToggleButton = styled(AriaToggleButton)<{ variant?: ButtonVariant }>`
  ${(p) => buttonCss(p)}
`;
export function Button(props: ButtonProps) {
  const { variant, onClick, onPress, disabled, isPending, type, ...rest } = props;
  const pressed = rest["aria-pressed"];
  const common = {
    variant,
    type: type ?? ("button" as const),
    isDisabled: disabled,
    isPending,
    onPress: onPress ?? onClick,
    ...rest,
  };
  if (pressed !== undefined) {
    const toggleRest = { ...common };
    delete toggleRest["aria-pressed"];
    return (
      <StyledToggleButton {...toggleRest} isSelected={pressed === true || pressed === "true"} />
    );
  }
  return <StyledAriaButton {...common} />;
}
export function SpinnerButton(props: ButtonProps & { loading?: boolean }) {
  const { loading, children, ...rest } = props;
  return (
    <Button {...rest} disabled={loading || rest.disabled} isPending={loading}>
      {loading ? <SpinIcon size={18} aria-hidden /> : null}
      {children}
    </Button>
  );
}
const SpinIcon = styled(Loader2)`
  animation: spin 0.9s linear infinite;
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

/* ----------------------------------- Link ---------------------------------- */

const linkButtonCss = (p: {
  theme: { colors: { accent: string; accentText: string; border: string; text: string } };
}) => `
  display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px;
  border-radius: 999px; font-weight: 500; cursor: pointer;
  &[data-hovered] { opacity: 0.88; }
  &[data-focus-visible] { outline: 2px solid ${p.theme.colors.accent}; outline-offset: 2px; }
`;
export const LinkButton = styled(AriaLink)`
  ${(p) => linkButtonCss(p)}
  background: ${(p) => p.theme.colors.accent};
  color: ${(p) => p.theme.colors.accentText};
`;
export const GhostLink = styled(AriaLink)`
  ${(p) => linkButtonCss(p)}
  padding: 9px 16px;
  border: 1px solid ${(p) => p.theme.colors.border};
  color: ${(p) => p.theme.colors.text};
`;
export const TabLink = styled(AriaLink)<{ active?: boolean }>`
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  background: ${(p) => (p.active ? p.theme.colors.text : p.theme.colors.surface2)};
  color: ${(p) => (p.active ? p.theme.colors.bg : p.theme.colors.text)};
  &[data-hovered] {
    opacity: 0.88;
  }
  &[data-focus-visible] {
    outline: 2px solid ${(p) => p.theme.colors.accent};
    outline-offset: 2px;
  }
`;

/* ------------------------------- Text fields ------------------------------- */

const fieldCss = (p: {
  theme: {
    colors: { surface: string; border: string; text: string; accent: string };
    radius: { md: string };
  };
}) => `
  width: 100%; padding: 11px 14px; border-radius: ${p.theme.radius.md};
  border: 1px solid ${p.theme.colors.border}; background: ${p.theme.colors.surface};
  color: ${p.theme.colors.text}; font: inherit;
  &[data-focused] { border-color: ${p.theme.colors.accent}; outline: none; }
  &[data-disabled] { opacity: 0.55; }
`;
const StyledTextField = styled(AriaTextField)`
  display: block;
  width: 100%;
`;
const StyledSearchField = styled(AriaSearchField)`
  display: block;
  width: 100%;
  input::-webkit-search-cancel-button {
    display: none;
  }
`;
const StyledInput = styled(AriaInput)`
  ${(p) => fieldCss(p)}
`;
const StyledTextArea = styled(AriaTextArea)`
  ${(p) => fieldCss(p)}
  min-height: 110px;
  resize: vertical;
`;
const NativeFileInput = styled.input`
  ${(p) => fieldCss(p)}
`;

function syntheticChange<T extends HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
  name: string | undefined,
  value: string,
): ChangeEvent<T> {
  return {
    target: { name: name ?? "", value },
    currentTarget: { name: name ?? "", value },
  } as unknown as ChangeEvent<T>;
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  ref?: Ref<HTMLInputElement>;
}
export function Input(props: InputProps) {
  const {
    type,
    name,
    value,
    defaultValue,
    onChange,
    onBlur,
    required,
    disabled,
    readOnly,
    id,
    placeholder,
    autoComplete,
    accept,
    ref,
    style,
    className,
    ...rest
  } = props;
  if (type === "file") {
    return (
      <NativeFileInput
        id={id}
        name={name}
        type="file"
        accept={accept}
        required={required}
        disabled={disabled}
        ref={ref}
        style={style}
        className={className}
        aria-label={rest["aria-label"]}
      />
    );
  }
  return (
    <StyledTextField
      id={id}
      name={name}
      type={type === "password" || type === "email" ? type : "text"}
      value={value === undefined ? undefined : String(value)}
      defaultValue={defaultValue === undefined ? undefined : String(defaultValue)}
      onChange={onChange ? (v) => onChange(syntheticChange(name, v)) : undefined}
      onBlur={onBlur as never}
      isRequired={required}
      isDisabled={disabled}
      isReadOnly={readOnly}
      aria-label={rest["aria-label"]}
      style={style}
      className={className}
    >
      <StyledInput placeholder={placeholder} autoComplete={autoComplete} ref={ref} />
    </StyledTextField>
  );
}

export interface TextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "onChange"
> {
  onChange?: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  ref?: Ref<HTMLTextAreaElement>;
}
export function Textarea(props: TextareaProps) {
  const {
    name,
    value,
    defaultValue,
    onChange,
    onBlur,
    required,
    disabled,
    readOnly,
    id,
    placeholder,
    rows,
    ref,
    style,
    className,
    ...rest
  } = props;
  return (
    <StyledTextField
      id={id}
      name={name}
      value={value === undefined ? undefined : String(value)}
      defaultValue={defaultValue === undefined ? undefined : String(defaultValue)}
      onChange={onChange ? (v) => onChange(syntheticChange(name, v)) : undefined}
      onBlur={onBlur as never}
      isRequired={required}
      isDisabled={disabled}
      isReadOnly={readOnly}
      aria-label={rest["aria-label"]}
      style={style}
      className={className}
    >
      <StyledTextArea placeholder={placeholder} rows={rows} ref={ref} />
    </StyledTextField>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel: string;
}) {
  return (
    <StyledSearchField value={value} onChange={onChange} aria-label={ariaLabel}>
      <StyledInput placeholder={placeholder} />
    </StyledSearchField>
  );
}

export const Label = styled(AriaLabel)`
  display: block;
  font-size: 14px;
  font-weight: 500;
  margin: 14px 0 6px;
`;
export const FieldError = styled.p`
  color: ${(p) => p.theme.colors.danger};
  font-size: 13px;
  margin: 6px 0 0;
`;

/* ---------------------------------- Select --------------------------------- */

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
  ${(p) => fieldCss(p)}
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  text-align: left;
  &[data-hovered] {
    opacity: 0.92;
  }
  &[data-focus-visible] {
    outline: 2px solid ${(p) => p.theme.colors.accent};
    outline-offset: 2px;
  }
  &[data-disabled] {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;
const StyledPopover = styled(AriaPopover)`
  background: ${(p) => p.theme.colors.surface};
  color: ${(p) => p.theme.colors.text};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radius.md};
  box-shadow: ${(p) => p.theme.shadow};
  padding: 6px;
  min-width: var(--trigger-width);
  max-height: 320px;
  overflow: auto;
  z-index: 80;
  &[data-entering] {
    animation: pop-in 140ms ease;
  }
  @keyframes pop-in {
    from {
      opacity: 0;
      transform: translateY(-4px);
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
  border-radius: 8px;
  cursor: pointer;
  outline: none;
  &[data-focused] {
    background: ${(p) => p.theme.colors.surface2};
  }
  &[data-selected] {
    font-weight: 600;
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

/* ------------------------------ Menu / Tooltip ------------------------------ */

export interface MenuActionItem {
  id: string;
  label: string;
  onAction: () => void;
  isDisabled?: boolean;
}
const StyledMenu = styled(AriaMenu)`
  outline: none;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 200px;
`;
const StyledMenuItem = styled(AriaMenuItem)`
  padding: 9px 12px;
  border-radius: 8px;
  cursor: pointer;
  outline: none;
  &[data-focused] {
    background: ${(p) => p.theme.colors.surface2};
  }
  &[data-disabled] {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
export function Dropdown({
  label,
  items,
  variant = "ghost",
}: {
  label: ReactNode;
  items: MenuActionItem[];
  variant?: ButtonVariant;
}) {
  return (
    <AriaMenuTrigger>
      <StyledAriaButton variant={variant}>
        {label}
        <ChevronDown size={16} aria-hidden />
      </StyledAriaButton>
      <StyledPopover>
        <StyledMenu onAction={(key) => items.find((i) => i.id === key)?.onAction()}>
          {items.map((item) => (
            <StyledMenuItem
              key={item.id}
              id={item.id}
              textValue={item.label}
              isDisabled={item.isDisabled}
            >
              {item.label}
            </StyledMenuItem>
          ))}
        </StyledMenu>
      </StyledPopover>
    </AriaMenuTrigger>
  );
}

const StyledTooltip = styled(AriaTooltip)`
  background: ${(p) => p.theme.colors.text};
  color: ${(p) => p.theme.colors.bg};
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 13px;
  box-shadow: ${(p) => p.theme.shadow};
  z-index: 90;
`;
export function Tooltip({ content, children }: { content: string; children: ReactNode }) {
  return (
    <AriaTooltipTrigger delay={350}>
      {children}
      <StyledTooltip>{content}</StyledTooltip>
    </AriaTooltipTrigger>
  );
}

/* ---------------------------------- Modal ---------------------------------- */

export const ModalBackdrop = styled(AriaModalOverlay)`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 60;
  padding: 16px;
  &[data-entering] {
    animation: fade-in 160ms ease;
  }
  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }
`;
const StyledModal = styled(AriaModal)`
  width: min(480px, 100%);
  outline: none;
`;
export const ModalBox = styled(AriaDialog)`
  background: ${(p) => p.theme.colors.surface};
  color: ${(p) => p.theme.colors.text};
  border-radius: ${(p) => p.theme.radius.lg};
  padding: 24px;
  box-shadow: ${(p) => p.theme.shadow};
  outline: none;
`;
export function Modal({
  isOpen,
  onOpenChange,
  title,
  children,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <ModalBackdrop isOpen={isOpen} onOpenChange={onOpenChange} isDismissable>
      <StyledModal>
        <ModalBox>
          {({ close }) => (
            <>
              <ModalHeader>
                <AriaHeading slot="title">{title}</AriaHeading>
                <Button variant="ghost" onPress={close} aria-label="Tutup dialog">
                  <X size={18} aria-hidden />
                </Button>
              </ModalHeader>
              {children}
            </>
          )}
        </ModalBox>
      </StyledModal>
    </ModalBackdrop>
  );
}
const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  h2 {
    margin: 0;
    font-size: 20px;
  }
`;

/* ----------------------------- Checkbox / Switch ---------------------------- */

const StyledCheckbox = styled(AriaCheckbox)`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  .box {
    width: 20px;
    height: 20px;
    border-radius: 6px;
    border: 1px solid ${(p) => p.theme.colors.border};
    background: ${(p) => p.theme.colors.surface};
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: ${(p) => p.theme.colors.accentText};
  }
  &[data-selected] .box {
    background: ${(p) => p.theme.colors.accent};
    border-color: transparent;
  }
  &[data-focus-visible] .box {
    outline: 2px solid ${(p) => p.theme.colors.accent};
    outline-offset: 2px;
  }
  &[data-disabled] {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;
export function Checkbox({
  children,
  isSelected,
  defaultSelected,
  onChange,
  isDisabled,
  name,
}: {
  children: ReactNode;
  isSelected?: boolean;
  defaultSelected?: boolean;
  onChange?: (selected: boolean) => void;
  isDisabled?: boolean;
  name?: string;
}) {
  return (
    <StyledCheckbox
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
      name={name}
    >
      {({ isSelected: selected }) => (
        <>
          <span className="box">{selected ? <Check size={14} aria-hidden /> : null}</span>
          {children}
        </>
      )}
    </StyledCheckbox>
  );
}
const StyledSwitch = styled(AriaSwitch)`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  .track {
    width: 44px;
    height: 24px;
    border-radius: 999px;
    background: ${(p) => p.theme.colors.surface2};
    border: 1px solid ${(p) => p.theme.colors.border};
    display: inline-flex;
    align-items: center;
    padding: 2px;
    transition: background ${(p) => p.theme.transition};
  }
  .thumb {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: ${(p) => p.theme.colors.text};
    transition: transform ${(p) => p.theme.transition};
  }
  &[data-selected] .track {
    background: ${(p) => p.theme.colors.accent};
  }
  &[data-selected] .thumb {
    transform: translateX(20px);
    background: #fff;
  }
  &[data-focus-visible] .track {
    outline: 2px solid ${(p) => p.theme.colors.accent};
    outline-offset: 2px;
  }
  &[data-disabled] {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;
export function Switch({
  children,
  isSelected,
  defaultSelected,
  onChange,
  isDisabled,
  ariaLabel,
}: {
  children?: ReactNode;
  isSelected?: boolean;
  defaultSelected?: boolean;
  onChange?: (selected: boolean) => void;
  isDisabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <StyledSwitch
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
      aria-label={ariaLabel}
    >
      <span className="track">
        <span className="thumb" />
      </span>
      {children}
    </StyledSwitch>
  );
}

/* ----------------------------------- Tabs ---------------------------------- */

/** Chip navigasi kategori/sortir: tautan React Aria, bukan tab panel. */
export const Tabs = styled.nav`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;
/** Tabs panel sungguhan berbasis React Aria untuk konten bertab. */
export const ContentTabs = styled(AriaTabs)``;
export const ContentTabList = styled(AriaTabList)`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;
export const ContentTab = styled(AriaTab)`
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  outline: none;
  background: ${(p) => p.theme.colors.surface2};
  color: ${(p) => p.theme.colors.text};
  &[data-selected] {
    background: ${(p) => p.theme.colors.text};
    color: ${(p) => p.theme.colors.bg};
  }
  &[data-focus-visible] {
    outline: 2px solid ${(p) => p.theme.colors.accent};
    outline-offset: 2px;
  }
`;
export const ContentTabPanel = styled(AriaTabPanel)`
  outline: none;
  padding-top: 16px;
`;

export const Pagination = styled.nav`
  display: flex;
  gap: 12px;
  justify-content: center;
  margin: 32px 0;
`;

/* ------------------------------- Non-interaktif ----------------------------- */

export const Card = styled.div`
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radius.lg};
  padding: ${(p) => p.theme.spacing.lg};
`;
export const Badge = styled.span`
  display: inline-flex;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  background: ${(p) => p.theme.colors.surface2};
  color: ${(p) => p.theme.colors.muted};
`;
export const Skeleton = styled.div`
  border-radius: ${(p) => p.theme.radius.md};
  background: ${(p) => p.theme.colors.surface2};
  min-height: 160px;
  animation: pulse 1.4s ease-in-out infinite;
  @keyframes pulse {
    50% {
      opacity: 0.55;
    }
  }
`;
export const PageTitle = styled.h1`
  font-size: 28px;
  margin: 8px 0 20px;
`;
export const SectionTitle = styled.h2`
  font-size: 20px;
  margin: 32px 0 16px;
`;
export const Muted = styled.p`
  color: ${(p) => p.theme.colors.muted};
  line-height: 1.6;
`;
export function Avatar({
  name,
  src,
  size = 40,
}: {
  name: string;
  src?: string | null;
  size?: number;
}) {
  if (src)
    return (
      <AvatarImg
        src={src}
        alt={name}
        width={size}
        height={size}
        style={{ width: size, height: size }}
      />
    );
  return (
    <AvatarFallback style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden>
      {name.slice(0, 1).toUpperCase()}
    </AvatarFallback>
  );
}
const AvatarImg = styled.img`
  border-radius: 50%;
  object-fit: cover;
  flex: none;
`;
const AvatarFallback = styled.span`
  border-radius: 50%;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: ${(p) => p.theme.colors.accent};
  color: #fff;
  font-weight: 700;
`;
export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <EmptyBox>
      <Inbox size={44} aria-hidden />
      <strong>{title}</strong>
      {description ? <Muted>{description}</Muted> : null}
      {children}
    </EmptyBox>
  );
}
const EmptyBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;
  padding: 56px 20px;
  color: ${(p) => p.theme.colors.muted};
  border: 1px dashed ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radius.lg};
`;
export type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes };
