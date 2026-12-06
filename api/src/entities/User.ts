import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from "typeorm";
import { Candidature } from "./Candidature";
import { Tag } from "./Tag";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @Column({ unique: true })
  email: string;

  @Column({ name: "mot_de_passe_hash" })
  motDePasseHash: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @OneToMany(() => Candidature, (candidature) => candidature.user)
  candidatures: Candidature[];

  @OneToMany(() => Tag, (tag) => tag.user)
  tags: Tag[];
}
