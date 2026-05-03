import { FaFacebookF } from "react-icons/fa";
import { FiInstagram } from "react-icons/fi";
import { AiOutlineTwitter } from "react-icons/ai";

export const SocialLinks = [
  {
    icon: <AiOutlineTwitter />,
  },
  {
    icon: <FiInstagram />,
  },
  {
    icon: <FaFacebookF />,
  },
];

export const Footer_1_Links = [
  {
    name: "HOME",
    path: "/",
    protected: false,
  },
  {
    name: "COURSES",
    path: "/user/courses",
    protected: true,
  },
  {
    name: "LEADERBOARD",
    path: "/user/leaderboard",
    protected: true,
  },
  {
    name: "VIRTUAL MENTOR",
    path: "/user/sathi",
    protected: true,
  },
];

export const Footer_2_Links = [
  {
    name: "PRIVACY POLICY",
    path: "#",
    protected: false,
  },
  {
    name: "TERMS OF SERVICE",
    path: "#",
    protected: false,
  },
  {
    name: "HELP CENTER",
    path: "#",
    protected: false,
  },
  {
    name: "CONTACT US",
    path: "#contact",
    protected: false,
  },
];

export const Navbar_Links = [
  {
    name: "HOME",
    path: "/",
    protected: false,
  },
  {
    name: "CONTACT",
    path: "#contact",
    protected: false,
  },
];
