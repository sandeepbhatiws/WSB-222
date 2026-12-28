import Image from "next/image";
import HomePage from "./Components/HomePage";

export const metadata = {
  title: "Inkwell | Stories & Tutorials for Developers",
  description: "Inkwell - stories, tutorials and ideas for curious developers.",
};


export default function Home() {
  return (
    <>
        <HomePage/>
    </>
  );
}
