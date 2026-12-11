import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import styles from "./StorePolicyPage.module.css";

export default function StorePolicyPage({ title, intro, contents, children }: {
  title: string;
  intro: string;
  contents?: readonly { id: string; title: string }[];
  children: ReactNode;
}) {
  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <header className={styles.heading}>
          <h1>{title}</h1>
          <p>{intro}</p>
        </header>
        <div className={contents ? styles.withContents : undefined}>
          {contents && (
            <nav className={styles.contents} aria-label="On this page">
              <p>On this page</p>
              <ul>
                {contents.map(({ id, title }) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}
              </ul>
            </nav>
          )}
          <article className={styles.content} aria-label={title}>
            {children}
          </article>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
