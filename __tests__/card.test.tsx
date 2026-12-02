import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Card from "@/components/Card";
import { POOL } from "@/lib/mock";

describe("Card", () => {
  it("renders content, CTA and favorite state", () => {
    const onFav = vi.fn();
    render(<Card item={POOL[0]} fav={true} onFav={onFav} />);
    expect(screen.getByRole("heading", { name: POOL[0].title })).toBeTruthy();
    expect(screen.getByText(POOL[0].cta)).toBeTruthy();
    const btn = screen.getByRole("button", { name: /remove from favorites/i });
    expect(btn.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(btn);
    expect(onFav).toHaveBeenCalled();
  });
});
