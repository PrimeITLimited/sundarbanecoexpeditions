export const navbarData = {
  logo: {
    name: "GoFly",
    tagline: "Travel.co",
    href: "/",
  },
  menu: [
    { label: "Home", href: "/" },
    {
      label: "Destinations",
      href: "/destinations",
      children: [
        { label: "Popular Places", href: "/destinations" },
        { label: "Our Destinations", href: "/destinations" },
      ],
    },
    {
      label: "Travel Package",
      href: "/packages",
      children: [
        { label: "Travel Package Style 01", href: "/packages" },
        { label: "Travel Package Style 02", href: "/packages" },
        { label: "Package Details", href: "/packages" },
      ],
    },
    {
      label: "Visa",
      href: "/visa",
      children: [
        { label: "Visa Services", href: "/visa" },
        { label: "Visa Assistance", href: "/visa" },
      ],
    },
    {
      label: "Pages",
      href: "/pages",
      children: [
        { label: "About Us", href: "/about" },
        { label: "Our Services", href: "/services" },
      ],
    },
    { label: "Contact", href: "/contact" },
  ],
  help: {
    label: "Need Help?",
    phone: "+880 1711 533 865",
    href: "tel:+8801711533865",
  },
  login: {
    label: "Login",
    href: "/login",
  },
};
