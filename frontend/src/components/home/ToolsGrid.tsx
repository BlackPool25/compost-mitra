import Link from "next/link";
import { Reveal } from "../Reveal";
import { Arrow, Icon, type IconName } from "./icons";
import styles from "./home.module.css";

const TOOLS: { href: string; icon: IconName; title: string; text: string; tone?: "heat" }[] = [
  { href: "/studio", icon: "studio", title: "Studio", text: "Blend your scraps and see C:N, moisture and pH change as you mix." },
  { href: "/recipes", icon: "recipes", title: "Recipes", text: "Get the best mixes from the scraps you have, for the crop you grow." },
  { href: "/pile-twin", icon: "twin", title: "Pile Twin", text: "Simulate 45 days of heat, moisture and pathogen reduction.", tone: "heat" },
  { href: "/ready-check", icon: "ready", title: "Ready Check", text: "A Tier 2 machine-learning screening aid for compost maturity." },
  { href: "/plants", icon: "plants", title: "Plants", text: "Nutrient and pH windows for the crops in the data." },
  { href: "/library", icon: "library", title: "Library", text: "Carbon, nitrogen, NPK and moisture for every feedstock." },
  { href: "/impact", icon: "impact", title: "Impact", text: "Estimate the waste and carbon you keep out of landfill." },
];

export function ToolsGrid() {
  return (
    <section className="section" aria-labelledby="tools-title">
      <div className="container">
        <Reveal>
          <span className="eyebrow">Seven tools</span>
          <h2 id="tools-title">Everything runs on your own machine</h2>
        </Reveal>
        <ul className={styles.tools}>
          {TOOLS.map((t, i) => (
            <li key={t.href}>
              <Reveal delay={(i % 4) * 70} className={styles.toolReveal}>
                <Link href={t.href} className={`card card-hover ${styles.tool}`}>
                  <span className={`${styles.toolIcon} ${t.tone === "heat" ? styles.toolIconHeat : ""}`}>
                    <Icon name={t.icon} size={26} />
                  </span>
                  <h3>{t.title}</h3>
                  <p className="small muted">{t.text}</p>
                  <span className={styles.toolArrow} aria-hidden="true">
                    <Arrow />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
