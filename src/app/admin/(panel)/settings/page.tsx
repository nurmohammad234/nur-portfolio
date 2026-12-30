import { SimpleForm } from "@/components/admin/simple-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { changePassword, saveProfile } from "../../actions";

export default async function SettingsPage() {
  await requireAdmin();
  const p = await db.profile.findUniqueOrThrow({ where: { id: 1 } });
  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-3xl">Settings</h1>
      <h2 className="mb-5 text-xl">Profile</h2>
      <SimpleForm formKey="profile" submit="Save profile" action={saveProfile} fields={[
        { name: "name", label: "Name", value: p.name, required: true },
        { name: "title", label: "Title", value: p.title, required: true },
        { name: "typingWords", label: "Typing effect, separated by commas", value: p.typingWords.join(", "), wide: true },
        { name: "bio", label: "Bio", type: "textarea", value: p.bio, wide: true, required: true },
        { name: "photoUrl", label: "Profile photo", type: "image", value: p.photoUrl },
        { name: "whatsapp", label: "WhatsApp number", value: p.whatsapp, hint: "With country code, for example 8801XXXXXXXXX. Leave empty to hide it." },
        { name: "email", label: "Public email", type: "email", value: p.email, required: true },
        { name: "location", label: "Location", value: p.location },
        { name: "github", label: "GitHub username", value: p.github },
        { name: "linkedin", label: "LinkedIn link", type: "url", value: p.linkedin },
      ]} />
      <h2 className="mb-5 mt-14 text-xl">Change password</h2>
      <SimpleForm formKey="password" submit="Change password" action={changePassword} resetOnSave fields={[
        { name: "current", label: "Current password", type: "password", required: true, autoComplete: "current-password" },
        { name: "next", label: "New password", type: "password", required: true, hint: "At least 10 characters.", autoComplete: "new-password" },
      ]} />
    </div>
  );
}
