import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ReactNode } from "react";
import {
  faCircleCheck,
  faCircleXmark,
} from "@fortawesome/free-solid-svg-icons";

interface SideProps {
  /** What this side does, in a sentence. */
  caption: ReactNode;
  children: ReactNode;
}

/** One rule: why it holds, over a `Do` and a `Dont`. */
export const DoDont = ({
  why,
  controls,
  children,
}: {
  why: ReactNode;
  /** A switch or button that acts on both sides at once. */
  controls?: ReactNode;
  children: ReactNode;
}) => (
  <>
    <p>{why}</p>
    {controls && <div>{controls}</div>}
    <div className="demo-do-dont">{children}</div>
  </>
);

export const Do = ({ caption, children }: SideProps) => (
  <figure className="demo-do">
    <figcaption>
      <strong>
        <FontAwesomeIcon icon={faCircleCheck} /> Do
      </strong>
      {caption}
    </figcaption>
    <div className="demo-do-dont-example">{children}</div>
  </figure>
);

export const Dont = ({ caption, children }: SideProps) => (
  <figure className="demo-dont">
    <figcaption>
      <strong>
        <FontAwesomeIcon icon={faCircleXmark} /> Don&apos;t
      </strong>
      {caption}
    </figcaption>
    <div className="demo-do-dont-example">{children}</div>
  </figure>
);
