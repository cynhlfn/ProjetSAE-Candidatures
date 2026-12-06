import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToOne,
  ManyToMany,
  JoinColumn,
  JoinTable,
} from "typeorm";
import { User } from "./User";
import { LettreMotivation } from "./LettreMotivation";
import { Tag } from "./Tag";

@Entity("candidatures")
export class Candidature {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "user_id" })
  userId: number;

  @ManyToOne(() => User, (user) => user.candidatures, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: User;

  @Column()
  entreprise: string;

  @Column({ name: "titre_poste" })
  titrePoste: string;

  @Column({ name: "texte_offre", type: "text", nullable: true })
  texteOffre?: string;

  @Column({ name: "lien_offre", nullable: true })
  lienOffre?: string;

  @Column({ name: "cv_nom", nullable: true })
  cvNom?: string;

  @Column({ name: "cv_lien", nullable: true })
  cvLien?: string;

  @Column({ default: "a_envoyer" })
  statut: string;

  @Column({ name: "date_candidature", type: "date", nullable: true })
  dateCandidature?: string;

  @Column({ type: "text", nullable: true })
  remarques?: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @OneToOne(() => LettreMotivation, (lettre) => lettre.candidature)
  lettre?: LettreMotivation;

  @ManyToMany(() => Tag, (tag) => tag.candidatures)
  @JoinTable({
    name: "candidature_tags",
    joinColumn: { name: "candidature_id", referencedColumnName: "id" },
    inverseJoinColumn: { name: "tag_id", referencedColumnName: "id" },
  })
  tags: Tag[];
}
