import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import "@/styles/study-hubs.css";

export function HubHeading({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <header className="study-hub-heading">
      <h1>{title}</h1>
      <p>{children}</p>
    </header>
  );
}

export type HubDestination = {
  href: string;
  title: string;
  description?: string;
  icon?: IconName;
};

export function HubLinks({ links }: { links: readonly HubDestination[] }) {
  return (
    <ul className="study-hub-links" role="list">
      {links.map(({ href, title, description, icon }) => (
        <li key={href}>
          <Link href={href} className="study-hub-link">
            {icon && (
              <Icon name={icon} size={20} className="study-hub-link-icon" />
            )}
            <span>
              <strong>{title}</strong>
              {description && <span>{description}</span>}
            </span>
            <Icon name="arrow" size={17} className="study-hub-link-arrow" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
