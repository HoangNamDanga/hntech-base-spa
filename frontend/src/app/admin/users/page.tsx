import UsersManager from "@/components/admin/UsersManager";

export const instant = false;

export const metadata = {
  title: "Quản lý người dùng | Admin CMS",
};

export default function AdminUsersPage() {
  return <UsersManager />;
}
