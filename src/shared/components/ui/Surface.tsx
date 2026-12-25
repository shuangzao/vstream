"use client";
/** Permukaan & tipografi non-interaktif: Card, Badge, judul, Avatar. */
import styled from "@emotion/styled";
import { glassCss } from "@/styles/glass";

export const Card = styled.div`
  ${(p) => glassCss(p.theme, false, false)}
  border-radius: 20px;
  padding: ${(p) => p.theme.spacing.lg};
  @media (max-width: 700px) {
    padding: ${(p) => p.theme.spacing.md};
    border-radius: ${(p) => p.theme.radius.md};
  }
  box-shadow: ${(p) => p.theme.shadowSm};
  transition:
    border-color ${(p) => p.theme.transition},
    box-shadow ${(p) => p.theme.transition},
    transform ${(p) => p.theme.transition};
`;
export const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  background: ${(p) => p.theme.colors.surface2};
  color: ${(p) => p.theme.colors.muted};
  border: 1px solid ${(p) => p.theme.colors.border};
`;
export const PageTitle = styled.h1`
  font-size: 28px;
  letter-spacing: -0.4px;
  margin: 0 0 ${(p) => p.theme.spacing.sm};
`;
export const SectionTitle = styled.h2`
  font-size: 20px;
  letter-spacing: -0.2px;
  margin: ${(p) => p.theme.layout.sectionGap} 0 ${(p) => p.theme.spacing.md};
  &:first-of-type {
    margin-top: ${(p) => p.theme.spacing.lg};
  }
  @media (max-width: 700px) {
    margin-top: ${(p) => p.theme.layout.sectionGapMobile};
  }
`;
export const Muted = styled.p`
  color: ${(p) => p.theme.colors.muted};
  line-height: 1.6;
  margin: 0;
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
  background: linear-gradient(
    135deg,
    ${(p) => p.theme.colors.accent},
    ${(p) => p.theme.colors.accentHover}
  );
  color: ${(p) => p.theme.colors.accentText};
  font-weight: 700;
`;
