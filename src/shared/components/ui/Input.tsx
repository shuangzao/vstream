"use client";
import styled from "@emotion/styled";
import {
  Button as AriaButton,
  Input as AriaInput,
  Label as AriaLabel,
  SearchField as AriaSearchField,
  TextArea as AriaTextArea,
  TextField as AriaTextField,
} from "react-aria-components";
import type {
  ChangeEvent,
  InputHTMLAttributes,
  ReactNode,
  Ref,
  TextareaHTMLAttributes,
} from "react";
import { AtSign, Eye, EyeOff, Lock, Mail, Search, User, X } from "lucide-react";
import { useState } from "react";
import { fieldCss, syntheticChange } from "./shared";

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
const FieldWrap = styled.span`
  position: relative;
  display: block;
  width: 100%;
  .field-icon {
    position: absolute;
    left: 13px;
    top: 50%;
    transform: translateY(-50%);
    color: ${(p) => p.theme.colors.muted};
    pointer-events: none;
    display: inline-flex;
    transition: color ${(p) => p.theme.transition};
  }
  &:focus-within .field-icon {
    color: ${(p) => p.theme.colors.accent};
  }
`;
const StyledInput = styled(AriaInput)<{ $icon?: boolean; $action?: boolean; $invalid?: boolean }>`
  ${(p) => fieldCss(p.theme, p.$invalid)}
  ${(p) => (p.$icon ? "padding-left: 42px;" : "")}
  ${(p) => (p.$action ? "padding-right: 44px;" : "")}
  border-radius: ${(p) => p.theme.radius.pill};
`;
const StyledTextArea = styled(AriaTextArea)<{ $invalid?: boolean }>`
  ${(p) => fieldCss(p.theme, p.$invalid)}
  min-height: 110px;
  resize: vertical;
  line-height: 1.55;
`;
const NativeFileInput = styled.input`
  ${(p) => fieldCss(p.theme)}
  border-style: dashed;
  cursor: pointer;
  &::file-selector-button {
    margin-right: 12px;
    padding: 7px 14px;
    border: 0;
    border-radius: 999px;
    background: ${(p) => p.theme.colors.accent};
    color: ${(p) => p.theme.colors.accentText};
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }
`;
const ClearButton = styled(AriaButton)`
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: ${(p) => p.theme.colors.muted};
  cursor: pointer;
  transition:
    background ${(p) => p.theme.transition},
    color ${(p) => p.theme.transition};
  &[data-hovered] {
    background: ${(p) => p.theme.colors.surfaceHover};
    color: ${(p) => p.theme.colors.text};
  }
  &[data-focus-visible] {
    outline: 2px solid ${(p) => p.theme.colors.accent};
    outline-offset: 1px;
  }
`;

function iconFor(type?: string, name?: string, id?: string): ReactNode {
  const key = `${name ?? ""} ${id ?? ""}`.toLowerCase();
  if (type === "email" || key.includes("email")) return <Mail size={18} aria-hidden />;
  if (type === "password" || key.includes("password")) return <Lock size={18} aria-hidden />;
  if (key.includes("username")) return <AtSign size={18} aria-hidden />;
  if (key.includes("displayname") || key.includes("name")) return <User size={18} aria-hidden />;
  return null;
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  ref?: Ref<HTMLInputElement>;
  /** Ikon kiri kustom; bila kosong ikon dipilih otomatis dari type/name. */
  icon?: ReactNode;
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
    icon,
    ...rest
  } = props;
  const [showPassword, setShowPassword] = useState(false);
  const invalid = rest["aria-invalid"] === true || rest["aria-invalid"] === "true";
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
  const leading = icon ?? iconFor(type, name, id);
  const isPassword = type === "password";
  const clearable = !isPassword && value !== undefined && String(value).length > 0 && !!onChange;
  return (
    <StyledTextField
      id={id}
      name={name}
      type={isPassword ? (showPassword ? "text" : "password") : type === "email" ? "email" : "text"}
      value={value === undefined ? undefined : String(value)}
      defaultValue={defaultValue === undefined ? undefined : String(defaultValue)}
      onChange={onChange ? (v) => onChange(syntheticChange(name, v)) : undefined}
      onBlur={onBlur as never}
      isRequired={required}
      isDisabled={disabled}
      isReadOnly={readOnly}
      isInvalid={invalid}
      aria-label={rest["aria-label"]}
      style={style}
      className={className}
    >
      <FieldWrap>
        {leading ? <span className="field-icon">{leading}</span> : null}
        <StyledInput
          placeholder={placeholder}
          autoComplete={autoComplete}
          ref={ref}
          $icon={!!leading}
          $action={isPassword || clearable}
          $invalid={invalid}
        />
        {isPassword ? (
          <ClearButton
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            onPress={() => setShowPassword((s) => !s)}
          >
            {showPassword ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
          </ClearButton>
        ) : clearable ? (
          <ClearButton aria-label="Hapus isi" onPress={() => onChange?.(syntheticChange(name, ""))}>
            <X size={17} aria-hidden />
          </ClearButton>
        ) : null}
      </FieldWrap>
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
  const invalid = rest["aria-invalid"] === true || rest["aria-invalid"] === "true";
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
      isInvalid={invalid}
      aria-label={rest["aria-label"]}
      style={style}
      className={className}
    >
      <StyledTextArea placeholder={placeholder} rows={rows} ref={ref} $invalid={invalid} />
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
      <FieldWrap>
        <span className="field-icon">
          <Search size={18} aria-hidden />
        </span>
        <StyledInput placeholder={placeholder} $icon $action={value.length > 0} />
        {value.length > 0 ? (
          <ClearButton aria-label="Hapus pencarian" onPress={() => onChange("")}>
            <X size={17} aria-hidden />
          </ClearButton>
        ) : null}
      </FieldWrap>
    </StyledSearchField>
  );
}

export const Label = styled(AriaLabel)`
  display: block;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.1px;
  margin: 16px 0 7px;
`;
export const FieldError = styled.p`
  color: ${(p) => p.theme.colors.danger};
  font-size: 13px;
  margin: 7px 0 0;
  display: flex;
  align-items: center;
  gap: 6px;
`;
export const FieldHint = styled.p`
  color: ${(p) => p.theme.colors.muted};
  font-size: 13px;
  margin: 7px 0 0;
`;
