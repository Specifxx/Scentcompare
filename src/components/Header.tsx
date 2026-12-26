import Link from "next/link";
import { Logo } from "./Logo";
import { RegionPicker } from "./RegionPicker";
import { PhoneSearch } from "./PhoneSearch";
import { SearchBox } from "./SearchBox";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "./MobileMenu";
import { HeaderMenus } from "./HeaderMenus";
import type { HeaderMenu, NavGroup } from "@/lib/nav";
import { CartHeaderLink } from "@/components/cart/CartHeaderLink";
import { PremiumMenu } from "@/components/plans/PremiumMenu";
import { AccountHeaderLink } from "@/components/premium/AccountHeaderLink";

export function Header({ groups, menus }: { groups: NavGroup[]; menus: HeaderMenu[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-card/90 backdrop-blur">
      <div className="relative flex h-[4.25rem] items-center gap-1 px-3 sm:gap-4 sm:px-4 lg:gap-2 lg:px-5 xl:gap-4">
        <Link href="/" prefetch={false} className="shrink-0" aria-label="ScentCompare home">
          <Logo wordmark="hidden min-[440px]:flex" />
        </Link>
        <HeaderMenus menus={menus} />
        <div className="hidden min-w-0 max-w-xl flex-1 md:block lg:hidden xl:block">
          <SearchBox />
        </div>
        <div className="ml-auto flex items-center gap-1 sm:gap-2 lg:gap-1 xl:gap-2">
          {/* Phones: one row (owner, 2026-12-26: "I don't want two rows for the header"); the button lays the search over it. So does a small laptop, where the menus left the box no room. */}
          <PhoneSearch button="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink hover:bg-sunk md:hidden lg:grid xl:hidden" bar="bg-card px-3 xl:hidden">
            <SearchBox />
          </PhoneSearch>
          <RegionPicker compact />
          {/* Day/night sits in the phone menu below sm, so Sign in fits beside the logo (2026-11-19). */}
          <span className="hidden sm:contents">
            <ThemeToggle />
          </span>
          {/* Sign in and Premium (owner, 2026-11-19: accounts on every site, visible on phones too). Premium (owner, 2026-12-25: a drop-down with every feature): in the header from xl, in the menu below it. */}
          <PremiumMenu className="hidden xl:block" />
          <AccountHeaderLink />
          {/* The cart list (components/cart, owner 2026-11-06), with its count: here from md; on phones it is in the bar at the foot of the screen. */}
        <CartHeaderLink className="hidden md:inline-flex" />
        <MobileMenu groups={groups} />
        </div>
      </div>
    </header>
  );
}
