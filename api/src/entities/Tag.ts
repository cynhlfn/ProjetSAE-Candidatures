import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  ManyToMany,
  JoinColumn,
} from "typeorm";
import { User } from "./User";
import { Candidature } from "./Candidature";

@Entity("tags")
export class Tag {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @Column({ name: "user_id" })
  userId: number;

  @ManyToOne(() => User, (user) => user.tags, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: User;

  @ManyToMany(() => Candidature, (candidature) => candidature.tags)
  candidatures: Candidature[];
}
