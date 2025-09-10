interface AuthorInfo {
  id: number;
  name: string;
  bio?: string;
}

export interface BookDTO {
  id: number;
  title: string;
  isbn: string;
  author: AuthorInfo; 
  description: string;
  priceUsd: number;
  authorId: number;
  publicationYear?: number;
  coverImageUrl?: string  ;
}
