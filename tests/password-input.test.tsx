// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PasswordInput } from "@/components/password-input";

afterEach(cleanup);

describe("PasswordInput", () => {
  it("toggles password visibility with the eye button", () => {
    const onChange = vi.fn();
    render(
      <label>
        Password
        <PasswordInput value="secret-password" onChange={onChange} autoComplete="current-password" />
      </label>,
    );

    const input = screen.getByLabelText("Password") as HTMLInputElement;
    expect(input.type).toBe("password");

    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(input.type).toBe("text");

    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input.type).toBe("password");
  });
});
