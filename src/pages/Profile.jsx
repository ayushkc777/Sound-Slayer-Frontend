import { Camera, LockKeyhole, LogOut, Save, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Button from "../components/common/Button";
import { useApp } from "../context/AppContext";

function Field({ label, name, defaultValue = "", disabled = false, type = "text" }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-muted">{label}</span>
      <input
        className="mt-2 min-h-12 w-full rounded border border-stone-300 bg-white px-4 outline-none focus:border-brand disabled:bg-stone-100"
        defaultValue={defaultValue}
        disabled={disabled}
        name={name}
        type={type}
      />
    </label>
  );
}

function Profile() {
  const { changePassword, logout, refreshProfile, updateProfile, user } = useApp();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  useEffect(() => {
    if (user?.id) {
      refreshProfile().catch(() => {});
    }
  }, [refreshProfile, user?.id]);

  if (!user) {
    return <Navigate replace to="/login" />;
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setMessage("");
    const formData = new FormData(event.currentTarget);

    try {
      await updateProfile({
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        address: formData.get("address"),
        avatarUrl: formData.get("avatarUrl"),
      });
      setEditing(false);
      setMessage("Profile changes saved.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordMessage("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const newPassword = formData.get("newPassword");
    const confirmPassword = formData.get("confirmPassword");

    if (newPassword !== confirmPassword) {
      setPasswordMessage("New passwords do not match.");
      return;
    }

    try {
      const data = await changePassword({
        currentPassword: formData.get("currentPassword"),
        newPassword,
      });
      form.reset();
      setPasswordMessage(data.message);
    } catch (error) {
      setPasswordMessage(error.message);
    }
  }

  return (
    <main className="page-shell section-space">
      <div className="flex flex-col justify-between gap-6 border-b border-stone-200 pb-10 md:flex-row md:items-end">
        <div>
          <p className="mb-4 text-sm font-black uppercase tracking-wide text-brand">My Account</p>
          <h1 className="text-5xl font-black md:text-6xl">Profile</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
            Manage your SoundSlayer Nepal account details, delivery address, and password.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button to="/orders" variant="light">View Orders</Button>
          <Button onClick={() => setEditing((value) => !value)} variant="outline">
            {editing ? "Cancel Edit" : "Edit Profile"}
          </Button>
        </div>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[360px_1fr]">
        <aside className="rounded-xl border border-stone-200 bg-white p-8">
          <div className="mx-auto grid h-36 w-36 place-items-center overflow-hidden rounded-full bg-red-50 text-brand">
            {user.avatarUrl ? (
              <img className="h-full w-full object-cover" src={user.avatarUrl} alt={user.name} />
            ) : (
              <UserRound className="h-16 w-16" />
            )}
          </div>
          <h2 className="mt-8 text-center text-3xl font-black">{user.name}</h2>
          <p className="mt-2 text-center text-muted">{user.email}</p>
          <div className="mt-8 grid gap-4 rounded-lg bg-[#eeeeee] p-6 text-sm">
            <p><strong>Phone</strong><br /><span className="text-muted">{user.phone || "Not added yet"}</span></p>
            <p><strong>Address</strong><br /><span className="text-muted">{user.address || "No saved delivery address"}</span></p>
          </div>
          <button className="mt-8 inline-flex items-center gap-2 font-bold text-brand" onClick={logout} type="button">
            <LogOut className="h-5 w-5" /> Logout
          </button>
        </aside>

        <section className="grid gap-8">
          <form className="rounded-xl border border-stone-200 bg-white p-8" key={`${user.email}-${user.phone}-${user.address}-${user.avatarUrl}`} onSubmit={handleProfileSubmit}>
            <div className="flex items-center gap-3">
              <Camera className="h-6 w-6 text-brand" />
              <h2 className="text-2xl font-black">Account Details</h2>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <Field defaultValue={user.name} disabled={!editing} label="Name" name="name" />
              <Field defaultValue={user.email} disabled={!editing} label="Email" name="email" type="email" />
              <Field defaultValue={user.phone} disabled={!editing} label="Phone" name="phone" />
              <Field defaultValue={user.avatarUrl} disabled={!editing} label="Profile Photo URL" name="avatarUrl" />
              <label className="block md:col-span-2">
                <span className="text-sm font-bold text-muted">Address</span>
                <textarea
                  className="mt-2 min-h-28 w-full rounded border border-stone-300 bg-white p-4 outline-none focus:border-brand disabled:bg-stone-100"
                  defaultValue={user.address || ""}
                  disabled={!editing}
                  name="address"
                />
              </label>
            </div>
            {message ? <p className="mt-5 font-bold text-brand">{message}</p> : null}
            {editing ? (
              <Button className="mt-8" type="submit">
                <Save className="h-5 w-5" /> Save Changes
              </Button>
            ) : null}
          </form>

          <form className="rounded-xl border border-stone-200 bg-white p-8" onSubmit={handlePasswordSubmit}>
            <div className="flex items-center gap-3">
              <LockKeyhole className="h-6 w-6 text-brand" />
              <h2 className="text-2xl font-black">Change Password</h2>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              <Field label="Current Password" name="currentPassword" type="password" />
              <Field label="New Password" name="newPassword" type="password" />
              <Field label="Confirm Password" name="confirmPassword" type="password" />
            </div>
            {passwordMessage ? <p className="mt-5 font-bold text-brand">{passwordMessage}</p> : null}
            <Button className="mt-8" type="submit">Update Password</Button>
          </form>
        </section>
      </div>
    </main>
  );
}

export default Profile;
