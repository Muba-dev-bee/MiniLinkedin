
export type PublicUser = {
  id: string;
  displayName: string;
  photoURL: string;
  headline?: string;
  bio?: string;
  location?: string;
  skills?: string[];
};

export type PublicUserWithSocial = PublicUser & {
  followers: string[];
  following: string[];
};

export type Comment = {
  id: string;
  content: string;
  createdAt: string;
  author: PublicUser;
};

export type Post = {
  id: string;
  content: string;
  imageUrl?: string;
  createdAt: string;
  author: PublicUser;
  likes: string[]; // Array of user IDs
  comments: Comment[];
};

export type PostInput = {
    content: string;
    imageUrl?: string;
}

export type CommentInput = {
    content: string;
}
