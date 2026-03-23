import User, { IUser } from './models/user';

export async function createProfile(userData: Partial<IUser>): Promise<IUser> {
  try {
    const user = new User(userData);
    await user.save();
    return user;
  } catch (error) {
    console.error('Error creating profile:', error);
    throw error;
  }
}

export async function getProfile(identifier: string): Promise<IUser | null> {
  try {
    const user = await User.findOne({
      $or: [{ username: identifier }, { email: identifier }]
    });
    return user;
  } catch (error) {
    console.error('Error fetching profile:', error);
    throw error;
  }
}

export async function updateProfile(userId: string, updates: Partial<IUser>): Promise<IUser | null> {
  try {
    const user = await User.findByIdAndUpdate(userId, updates, { new: true });
    return user;
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
}

export function formatProfile(user: IUser): string {
  return `
Username: ${user.username}
Name: ${user.name}
Email: ${user.email}
Bio: ${user.bio}
Phone: ${user.phone || 'Not provided'}
Last Active: ${user.lastActive.toLocaleString()}
  `.trim();
}
