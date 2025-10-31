import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn, Index, OneToMany
} from 'typeorm';
import { ObjectType, Field, ID, Int, Directive, HideField } from '@nestjs/graphql';
import { User } from '../users/user.entity';
import { Vote } from '../votes/vote.entity';

@Directive('@key(fields: "id")')
@Directive('@shareable')
@ObjectType()
@Entity({ name: 'ideas' })
export class Idea {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column({ length: 200 })
  title: string;

  @Field({ nullable: true })
  @Column('text', { nullable: true })
  description?: string;

  @Field(() => User, { nullable: true })
  @ManyToOne(() => User, { nullable: true, eager: false })
  @JoinColumn({ name: 'created_by' })
  createdBy?: User;

  @Field()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Field(() => Int)
  @Column({ name: 'vote_count', type: 'int', default: 0 })
  @Index()
  voteCount: number;

  @HideField()
  @OneToMany(() => Vote, (vote) => vote.idea, { eager: false })
  votes?: Vote[];
}
