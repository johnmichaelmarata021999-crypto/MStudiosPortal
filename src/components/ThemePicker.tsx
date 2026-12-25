import React from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { DEFAULT_THEME_ID, PORTAL_THEMES, ThemeId } from '../utils/themes';

interface ThemePickerProps {
  selectedThemeId: ThemeId | '';
  onSelect: (themeId: ThemeId | '') => void;
  allowGlobalOption?: boolean;
  onRestoreDefault?: () => void;
  title?: string;
  description?: string;
}

export function ThemePicker({
  selectedThemeId,
  onSelect,
  allowGlobalOption = false,
  onRestoreDefault,
  title = 'Color Theme',
  description = 'Choose a high-contrast luxury palette for guests. Every theme stays easy to read for all ages.',
}: ThemePickerProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-[19px] font-semibold text-[var(--theme-text)]">{title}</h3>
          <p className="text-[14px] text-[var(--theme-text-muted)] mt-0.5">{description}</p>
        </div>

        {onRestoreDefault && (
          <button
            type="button"
            onClick={onRestoreDefault}
            className="inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-xl border border-[var(--theme-border-strong)] bg-[var(--theme-surface-strong)] text-[14px] font-medium text-[var(--theme-text)] hover:border-[var(--theme-accent)] whitespace-nowrap shrink-0 transition-colors"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>Restore Default</span>
          </button>
        )}
      </div>

      {allowGlobalOption && (
        <button
          type="button"
          onClick={() => onSelect('')}
          aria-pressed={selectedThemeId === ''}
          className={`w-full text-left p-4 rounded-2xl border transition-all min-h-[56px] flex items-center justify-between gap-3 ${
            selectedThemeId === ''
              ? 'border-[var(--theme-accent)] bg-[var(--theme-accent-soft)]'
              : 'border-[var(--theme-border)] bg-[var(--theme-surface-strong)] hover:border-[var(--theme-border-strong)]'
          }`}
        >
          <div>
            <div className="text-[16px] font-semibold text-[var(--theme-text)]">
              Use Portal Default Theme
            </div>
            <div className="text-[13px] text-[var(--theme-text-muted)]">
              Automatically matches the global M Studios appearance setting.
            </div>
          </div>
          {selectedThemeId === '' && (
            <span
              className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--theme-accent)',
                color: 'var(--theme-accent-text)',
              }}
              aria-hidden="true"
            >
              <Check className="w-4 h-4" />
            </span>
          )}
        </button>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {PORTAL_THEMES.map((theme) => {
          const isSelected = selectedThemeId === theme.id;
          const isDefault = theme.id === DEFAULT_THEME_ID;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelect(theme.id)}
              aria-pressed={isSelected}
              className={`group text-left rounded-2xl overflow-hidden border transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-[3px] focus-visible:outline-[var(--theme-focus)] focus-visible:outline-offset-2 ${
                isSelected
                  ? 'border-[var(--theme-accent)] ring-2 ring-[var(--theme-accent)]/35'
                  : 'border-[var(--theme-border)] hover:border-[var(--theme-border-strong)]'
              }`}
              style={{ backgroundColor: theme.vars.bg }}
            >
              <div className="h-16 p-3 flex items-end justify-between relative border-b border-black/10">
                <div className="flex items-center gap-1.5">
                  {theme.swatches.map((swatch, idx) => (
                    <span
                      key={idx}
                      className="w-6 h-6 rounded-full border border-black/15 shadow-sm"
                      style={{ backgroundColor: swatch }}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                {isSelected && (
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 shadow-sm"
                    style={{
                      backgroundColor: theme.vars.accent,
                      color: theme.vars.accentText,
                    }}
                    aria-label="Selected theme"
                  >
                    <Check className="w-4 h-4" />
                  </span>
                )}
              </div>

              <div className="p-3.5" style={{ color: theme.vars.text }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-semibold leading-tight">{theme.name}</span>
                  {isDefault && (
                    <span
                      className="text-[11px] font-semibold uppercase tracking-wider opacity-75 shrink-0"
                      style={{ color: theme.vars.textMuted }}
                    >
                      Default
                    </span>
                  )}
                </div>
                <p
                  className="text-[12.5px] leading-snug mt-1 line-clamp-2"
                  style={{ color: theme.vars.textMuted }}
                >
                  {theme.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
