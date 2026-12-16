import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { categoryLabels } from "../data/purchaseLabels";
import { CategoryIcon } from "./CategoryIcon";
import "./CategoryDropdown.css";

type CategoryDropdownProps = {
  selectedValue: string;
  onCategoryChange: (category: string) => void;
  errorId?: string;
  invalid?: boolean;
};

const categories = Array.from(categoryLabels);

export function CategoryDropdown({
  selectedValue,
  onCategoryChange,
  errorId,
  invalid = false,
}: CategoryDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const menuId = useId();

  const selectedLabel = categoryLabels.get(selectedValue);

  function openMenu() {
    const selectedIndex = categories.findIndex(
      ([value]) => value === selectedValue,
    );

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

  function handleSelect(category: string) {
    if (category !== selectedValue) {
      onCategoryChange(category);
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
        (previous) =>
          (previous + direction + categories.length) % categories.length,
      );

      return;
    }

    if (!isOpen) return;

    if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    }

    if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(categories.length - 1);
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleSelect(categories[activeIndex][0]);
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
    <div className="category-dropdown" ref={dropdownRef}>
      <button
        ref={triggerRef}
        id="category-select"
        type="button"
        role="combobox"
        className="category-dropdown-trigger"
        aria-labelledby="category-label"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-required="true"
        data-field="category"
        aria-invalid={invalid}
        aria-describedby={invalid ? errorId : undefined}
        aria-controls={isOpen ? menuId : undefined}
        aria-activedescendant={isOpen ? `${menuId}-${activeIndex}` : undefined}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
      >
        {selectedValue && <CategoryIcon category={selectedValue} />}

        <span>{selectedLabel ?? "Select a category"}</span>

        <span className="category-dropdown-arrow" aria-hidden="true" />
      </button>

      <input type="hidden" name="categories" value={selectedValue} />

      {isOpen && (
        <ul
          ref={menuRef}
          id={menuId}
          role="listbox"
          aria-labelledby="category-label"
          className="category-dropdown-menu"
        >
          {categories.map(([value, label], index) => (
            <li
              id={`${menuId}-${index}`}
              key={value}
              role="option"
              aria-selected={selectedValue === value}
              className="category-dropdown-option"
              data-active={activeIndex === index}
              onClick={() => handleSelect(value)}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <CategoryIcon category={value} />
              <span>{label}</span>

              {selectedValue === value && <span aria-hidden="true">✓</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
