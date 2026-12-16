import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { CategoryIcon } from "./CategoryIcon";
import "./Dropdown.css";

type DropdownProps = {
  id: string;
  name: string;
  labelId: string;
  options: ReadonlyMap<string, string>;
  selectedValue: string;
  onChange: (value: string) => void;
  placeholder: string;
  variant?: "sage" | "vanilla";
  showIcons?: boolean;
  required?: boolean;
  clearable?: boolean;
  field?: string;
  errorId?: string;
  invalid?: boolean;
};

export function Dropdown({
  id,
  name,
  labelId,
  options,
  selectedValue,
  onChange,
  placeholder,
  variant = "sage",
  showIcons = false,
  required = false,
  clearable = false,
  field,
  errorId,
  invalid = false,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const menuId = useId();

  const items = Array.from(options);

  if (clearable && !required) {
    items.unshift(["", "None"]);
  }

  const selectedLabel = options.get(selectedValue);

  function openMenu() {
    if (items.length === 0) return;

    const selectedIndex = items.findIndex(([value]) => value === selectedValue);

    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setIsOpen(true);
  }

  function handleToggle() {
    if (isOpen) {
      setIsOpen(false);
    } else {
      openMenu();
    }
  }

  function handleSelect(value: string) {
    if (value !== selectedValue) {
      onChange(value);
    }

    setIsOpen(false);
    triggerRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      return;
    }

    if (event.key === "Tab") {
      setIsOpen(false);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();

      if (!isOpen) {
        openMenu();
        return;
      }

      const direction = event.key === "ArrowDown" ? 1 : -1;

      setActiveIndex(
        (previous) => (previous + direction + items.length) % items.length,
      );

      return;
    }

    if (!isOpen) return;

    if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(items.length - 1);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      const activeItem = items[activeIndex];

      if (activeItem) {
        handleSelect(activeItem[0]);
      }
    }
  }

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !dropdownRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      menuRef.current?.children[activeIndex]?.scrollIntoView({
        block: "nearest",
      });
    }
  }, [isOpen, activeIndex]);

  return (
    <div className={`dropdown dropdown--${variant}`} ref={dropdownRef}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        className="dropdown-trigger"
        aria-labelledby={labelId}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-required={required}
        data-field={field}
        aria-invalid={invalid}
        aria-describedby={invalid ? errorId : undefined}
        aria-controls={isOpen ? menuId : undefined}
        aria-activedescendant={isOpen ? `${menuId}-${activeIndex}` : undefined}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
      >
        {showIcons && selectedValue && (
          <CategoryIcon category={selectedValue} />
        )}

        <span className="dropdown-value">{selectedLabel ?? placeholder}</span>

        <span className="dropdown-arrow" aria-hidden="true" />
      </button>

      <input type="hidden" name={name} value={selectedValue} />

      {isOpen && (
        <ul
          ref={menuRef}
          id={menuId}
          role="listbox"
          aria-labelledby={labelId}
          className="dropdown-menu"
        >
          {items.map(([value, label], index) => (
            <li
              id={`${menuId}-${index}`}
              key={value}
              role="option"
              aria-selected={selectedValue === value}
              className="dropdown-option"
              data-active={activeIndex === index}
              onClick={() => handleSelect(value)}
              onMouseEnter={() => setActiveIndex(index)}
            >
              {showIcons && value && <CategoryIcon category={value} />}

              <span className="dropdown-option-label">{label}</span>

              {selectedValue === value && (
                <span className="dropdown-checkmark" aria-hidden="true">
                  ✓
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
