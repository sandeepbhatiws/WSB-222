# Inkwell: Static Blog Website

A responsive blog website built with **HTML5 and Tailwind CSS only**. It is a static frontend for practising layouts and Tailwind utility classes before rebuilding the same project in React.

## Pages

| File                | What it shows                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------- |
| `index.html`        | Navbar, hero, featured blogs, latest blogs, categories, newsletter, footer                           |
| `blogs.html`        | Search bar, category filters, sort dropdown, 9 blog cards, pagination, empty-state example         |
| `blog-details.html` | Breadcrumb, full article with code blocks, like button, comments, comment form, related blogs        |
| `login.html`        | Email/password form, remember me, forgot password, social login buttons                              |
| `register.html`     | Full name, email, password, confirm password, terms checkbox, social sign-up buttons                 |

## How to Run (VS Code + Live Server)

1. Open the `Blog Website` folder in **VS Code**.
2. Open the **Extensions** panel (`Ctrl + Shift + X`), search for **Live Server** (by Ritwick Dey) and click **Install**.
3. Open `index.html`, right-click inside the editor and choose **Open with Live Server**.
   You can also click **Go Live** in the bottom-right status bar.
4. Your browser opens at `http://127.0.0.1:5500/index.html`. Use the navbar to move between pages.

> You need an **internet connection**, because Tailwind CSS, the Inter font and all images load from CDNs.
> You can also double-click any `.html` file to open it directly in a browser.

## How Tailwind Is Loaded

Each page includes the official Tailwind CSS v4 Play CDN in the `<head>`:

```html
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
```

This is the only `<script>` tag in the project. It is Tailwind's own loader, which turns utility classes into CSS in the browser. The project contains **no custom JavaScript**.

The small `<style type="text/tailwindcss">` block in each page sets the Inter font through Tailwind's `@theme` directive.
VS Code may underline `@theme` with an "Unknown at rule" warning. This is harmless. Installing the **Tailwind CSS IntelliSense** extension removes the warning and adds class autocompletion.

## Interactive-Looking Elements Without JavaScript

| Element                           | How it works                                                          |
| --------------------------------- | --------------------------------------------------------------------- |
| Mobile hamburger menu             | Native `<details>` / `<summary>` element, toggled with `group-open:`   |
| Hover and focus effects           | Tailwind `hover:`, `focus:`, `focus-visible:` and `group-hover:`      |
| Table of contents (details page)  | Plain `#anchor` links with `scroll-smooth`                            |
| Sort dropdown                     | Native `<select>` (it opens, but does not sort anything)              |
| Like / Unlike / Post Comment, etc.| `<button type="button">`, so clicking them does nothing               |

All forms use `type="button"`, so nothing is ever submitted, validated or stored.

## Converting to React Later

Each repeated block is marked with an HTML comment such as `<!-- Blog Card -->` or `<!-- NAVBAR (reusable component) -->`. These map directly to components:

- `Navbar`: same markup on every page except for the active link
- `Footer`
- `BlogCard`: identical structure everywhere; props: `image`, `category`, `title`, `excerpt`, `author`, `avatar`, `date`, `readTime`, `likes`, `comments`
- `FeaturedCard` / `HorizontalCard`: layout variants used on the home page
- `CategoryCard`, `Pagination`, `EmptyState`
- `Comment`: contains a nested reply, a good case for recursion
- `CommentForm`, `LikeButton` (shows both the "Like" and "Unlike" states), `Newsletter`

In React, the hard-coded cards become an array of objects rendered with `.map()`. The static "Unlike" state becomes `useState`, and the empty-state block is shown conditionally.

## Credits

- Images: [Unsplash](https://unsplash.com)
- Avatars: [randomuser.me](https://randomuser.me)
- Icons: [Heroicons](https://heroicons.com) and [Simple Icons](https://simpleicons.org) (inline SVG)
