import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from "typeorm";
import { Candidature } from "./Candidature";

@Entity("lettres_motivation")
export class LettreMotivation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "candidature_id", unique: true })
  candidatureId: number;

  @OneToOne(() => Candidature, (candidature) => candidature.lettre, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "candidature_id" })
  candidature: Candidature;

  @Column({ type: "text" })
  contenu: string;
}
