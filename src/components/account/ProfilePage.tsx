"use client";

import { useState, useEffect, useRef } from "react";
import { useAuthStore } from "@/store/auth.store";
import { Button, Image, Input, Progress } from "@heroui/react";
import { Icon } from "@/components/ui/Icon";
import { Button as HerouiButton } from "@heroui/react";
import { updateProfile, getCurrentUser } from "@/lib/api/users";
import { AvatarSelectModal } from "@/components/modals/AvatarSelectModal";
import { uploadToIpfs, type UploadProgress } from "@/lib/services/ipfs";

export function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingAvatar, setIsSavingAvatar] = useState(false);
  const [isSavingUsername, setIsSavingUsername] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [username, setUsername] = useState(user?.username || "");
  const [avatar, setAvatar] = useState(user?.avatar || ""); // preset avatar path OR existing URL
  const [avatarFile, setAvatarFile] = useState<File | null>(null); // custom upload
  const [avatarPreview, setAvatarPreview] = useState<string>(""); // data URL preview for custom upload
  const [avatarUploadProgress, setAvatarUploadProgress] = useState<UploadProgress | null>(
    null
  );
  const [birthday, setBirthday] = useState(
    user?.birthday ? new Date(user.birthday).toISOString().split("T")[0] : ""
  );
  const [address, setAddress] = useState(user?.address || "");
  const [addressAlt, setAddressAlt] = useState(user?.addressAlt || "");
  const [city, setCity] = useState(user?.city || "");
  const [state, setState] = useState(user?.state || "");
  const [country, setCountry] = useState(user?.country || "");
  const [phone, setPhone] = useState(user?.phone || "");

  // Load user data when component mounts or user changes
  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setUsername(user.username || "");
      setAvatar(user.avatar || "");
      setAvatarFile(null);
      setAvatarPreview("");
      setAvatarUploadProgress(null);
      setBirthday(
        user.birthday ? new Date(user.birthday).toISOString().split("T")[0] : ""
      );
      setAddress(user.address || "");
      setAddressAlt(user.addressAlt || "");
      setCity(user.city || "");
      setState(user.state || "");
      setCountry(user.country || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  const handleEdit = () => {
    setIsEditing(true);
    setError(null);
  };

  const handleCancel = () => {
    // Reset to original values
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setUsername(user.username || "");
      setAvatar(user.avatar || "");
      setAvatarFile(null);
      setAvatarPreview("");
      setAvatarUploadProgress(null);
      setBirthday(
        user.birthday ? new Date(user.birthday).toISOString().split("T")[0] : ""
      );
      setAddress(user.address || "");
      setAddressAlt(user.addressAlt || "");
      setCity(user.city || "");
      setState(user.state || "");
      setCountry(user.country || "");
      setPhone(user.phone || "");
    }
    setIsEditing(false);
    setError(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);

    try {
      const updatedUser = await updateProfile({
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        birthday: birthday || undefined,
        address: address.trim() || undefined,
        addressAlt: addressAlt.trim() || undefined,
        city: city.trim() || undefined,
        state: state.trim() || undefined,
        country: country.trim() || undefined,
        phone: phone.trim() || undefined,
      });

      // Update auth store with new user data
      updateUser(updatedUser);
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle avatar selection from modal
  const handleAvatarSelect = (avatarPath: string) => {
    setAvatar(avatarPath);
    setAvatarFile(null);
    setAvatarPreview("");
    setAvatarUploadProgress(null);
  };

  // Handle custom avatar upload
  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB");
      return;
    }

    // Only set preview now. Actual upload happens when user clicks Save.
    setAvatarFile(file);
    setAvatarUploadProgress(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setAvatarPreview(base64String);
    };
    reader.readAsDataURL(file);
  };

  // Save avatar separately
  const handleSaveAvatar = async () => {
    if (!avatar && !avatarFile) {
      setError("Please select an avatar");
      return;
    }

    setIsSavingAvatar(true);
    setError(null);

    try {
      let finalAvatarUrl = avatar;

      if (avatarFile) {
        const uploadResult = await uploadToIpfs(avatarFile, (progress) => {
          setAvatarUploadProgress(progress);
        });
        finalAvatarUrl = uploadResult.gatewayUrl;
        setAvatar(finalAvatarUrl);
        setAvatarFile(null);
        setAvatarPreview("");
      }

      const updatedUser = await updateProfile({
        avatar: finalAvatarUrl,
      });

      // Update auth store with new user data
      updateUser(updatedUser);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update avatar");
    } finally {
      setIsSavingAvatar(false);
      setAvatarUploadProgress(null);
    }
  };

  // Save username separately
  const handleSaveUsername = async () => {
    if (!username.trim()) {
      setError("Username cannot be empty");
      return;
    }

    setIsSavingUsername(true);
    setError(null);

    try {
      const updatedUser = await updateProfile({
        username: username.trim(),
      });

      // Update auth store with new user data
      updateUser(updatedUser);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update username");
    } finally {
      setIsSavingUsername(false);
    }
  };

  const inputClassNames = {
    inputWrapper: "bg-background-sunken border border-[rgba(63,71,84,0.24)] rounded-md",
    input: "text-white",
    label: "text-white",
  };

  return (
    <>
      <div className="flex flex-col items-start gap-10 w-full">
        {/* Page Title */}
        <h2 className="text-lg leading-[20px] tracking-[-0.02em] font-medium text-white">
          Profile
        </h2>

        

        {/* Error Message */}
        {error && (
          <div className="w-full p-3 bg-red-500/10 border border-red-500/50 rounded-md">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {/* Profile Picture Section */}
        <div className="flex flex-col items-start gap-3 w-full">
          <label className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
            Profile picture
          </label>
          <div className="flex flex-row items-center gap-4 w-full">
            {/* Avatar Display */}
            <div className="relative w-[80px] h-[80px] rounded-full overflow-hidden cursor-pointer group">
              <Image
                src={
                  avatarPreview ||
                  avatar ||
                  user?.avatar ||
                  "/assets/avatar/avatar (1).png"
                }
                alt={user?.name || "User"}
                width={80}
                height={80}
                className="w-full h-full object-cover"
                onClick={() => avatarInputRef.current?.click()}
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Icon name="camera" className="w-5 h-5 text-white" />
              </div>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
            </div>

            {/* Avatar Actions */}
            <div className="flex flex-col gap-2 flex-1">
              <div className="flex flex-row gap-2">
                <HerouiButton
                  onPress={() => setAvatarModalOpen(true)}
                  className="h-9 px-4 bg-[rgba(63,71,84,0.24)] rounded-full"
                >
                  <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                    Select Avatar
                  </span>
                </HerouiButton>
                <HerouiButton
                  onPress={handleSaveAvatar}
                  isDisabled={
                    isSavingAvatar ||
                    (!!avatarFile ? false : avatar === (user?.avatar || ""))
                  }
                  className="h-9 px-4 bg-[#003E82] rounded-full"
                >
                  <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                    {avatarUploadProgress
                      ? `Uploading ${avatarUploadProgress.percentage}%`
                      : isSavingAvatar
                        ? "Saving..."
                        : "Save"}
                  </span>
                </HerouiButton>
              </div>
              <p className="text-xs leading-[140%] tracking-[-0.02em] font-medium text-[#555F71]">
                Click avatar to upload custom image, or select from pre-generated avatars
              </p>
            </div>
          </div>
        </div>

        {/* Username Section */}
        <div className="flex flex-col items-start gap-3 w-full">
          <label className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
            Username
          </label>
          <div className="flex flex-row items-center gap-3 w-full max-w-lg">
            <Input
              type="text"
              value={username}
              onValueChange={setUsername}
              placeholder="Enter username"
              classNames={inputClassNames}
              className="flex-1"
            />
            <HerouiButton
              onPress={handleSaveUsername}
              isDisabled={isSavingUsername || username.trim() === (user?.username || "")}
              className="h-9 px-5 bg-[#003E82] rounded-full"
            >
              <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                {isSavingUsername ? "Saving..." : "Save"}
              </span>
            </HerouiButton>
          </div>
        </div>

        {/* Personal Information Section */}
        <div className="flex flex-col items-start gap-6 w-full">
          <h3 className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
            Personal Information
          </h3>

          <div className="flex flex-col gap-4 w-full max-w-lg">
            {/* First Name */}
            <div className="flex flex-col gap-2">
              <Input
                type="text"
                label="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                disabled={!isEditing}
                placeholder="Enter first name"
                classNames={inputClassNames}
              />
            </div>

            {/* Last Name */}
            <div className="flex flex-col gap-2">
              <Input
                type="text"
                label="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                disabled={!isEditing}
                placeholder="Enter last name"
                classNames={inputClassNames}
              />
            </div>

            {/* Birthday */}
            <div className="flex flex-col gap-2">
              <Input
                type="date"
                label="Birthday"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                disabled={!isEditing}
                classNames={inputClassNames}
              />
            </div>

            {/* Phone */}
            <div className="flex flex-col gap-2">
              <Input
                type="tel"
                label="Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={!isEditing}
                placeholder="Enter phone number"
                classNames={inputClassNames}
              />
            </div>
          </div>
        </div>

        {/* Address Information Section */}
        <div className="flex flex-col items-start gap-6 w-full">
          <h3 className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
            Address Information
          </h3>

          <div className="flex flex-col gap-4 w-full max-w-lg">
            {/* Address */}
            <div className="flex flex-col gap-2">
              <Input
                type="text"
                label="Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                disabled={!isEditing}
                placeholder="Enter address"
                classNames={inputClassNames}
              />
            </div>

            {/* Address Alt */}
            <div className="flex flex-col gap-2">
              <Input
                type="text"
                label="Address (Alternative)"
                value={addressAlt}
                onChange={(e) => setAddressAlt(e.target.value)}
                disabled={!isEditing}
                placeholder="Enter alternative address"
                classNames={inputClassNames}
              />
            </div>

            {/* City */}
            <div className="flex flex-col gap-2">
              <Input
                type="text"
                label="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                disabled={!isEditing}
                placeholder="Enter city"
                classNames={inputClassNames}
              />
            </div>

            {/* State */}
            <div className="flex flex-col gap-2">
              <Input
                type="text"
                label="State"
                value={state}
                onChange={(e) => setState(e.target.value)}
                disabled={!isEditing}
                placeholder="Enter state"
                classNames={inputClassNames}
              />
            </div>

            {/* Country */}
            <div className="flex flex-col gap-2">
              <Input
                type="text"
                label="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                disabled={!isEditing}
                placeholder="Enter country"
                classNames={inputClassNames}
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-row items-center gap-3">
          {isEditing ? (
            <>
              <HerouiButton
                onPress={handleSave}
                isDisabled={isSaving}
                className="h-9 px-5 bg-[#003E82] rounded-full"
              >
                <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                  {isSaving ? "Saving..." : "Save Profile"}
                </span>
              </HerouiButton>
              <HerouiButton
                onPress={handleCancel}
                isDisabled={isSaving}
                className="h-9 px-5 bg-[rgba(63,71,84,0.24)] rounded-full"
              >
                <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                  Cancel
                </span>
              </HerouiButton>
            </>
          ) : (
            <HerouiButton
              onPress={handleEdit}
              className="h-9 px-5 bg-[#003E82] rounded-full"
            >
              <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                Edit Profile
              </span>
            </HerouiButton>
          )}
        </div>
      </div>

      {/* Avatar Selection Modal */}
      <AvatarSelectModal
        isOpen={avatarModalOpen}
        onClose={() => setAvatarModalOpen(false)}
        onSelect={handleAvatarSelect}
        currentAvatar={avatar || user?.avatar || null}
      />
    </>
  );
}
