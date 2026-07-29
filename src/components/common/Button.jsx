import { Link } from "react-router-dom";

const styles = {
  primary: "bg-brand text-white shadow-lg shadow-brand/20 hover:bg-[#8d0016]",
  outline: "border border-brand text-brand hover:bg-brand hover:text-white",
  dark: "bg-ink text-white hover:bg-black",
  light: "border border-stone-300 bg-white text-ink hover:border-brand hover:text-brand",
};

function Button({ children, to, type = "button", variant = "primary", className = "", ...props }) {
  const classes = `inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-6 text-sm font-bold transition ${styles[variant]} ${className}`;

  if (to) {
    return (
      <Link className={classes} to={to} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} type={type} {...props}>
      {children}
    </button>
  );
}

export default Button;
