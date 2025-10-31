import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Unique,
} from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { User } from '../users/user.entity';
import { Idea } from '../ideas/idea.entity';

/**
 * The Vote entity represents a single upvote from a user on a given idea.
 * A unique constraint on (user, idea) enforces the one‑vote per user per
 * idea rule.  Votes are many‑to‑one relationships to both users and
 * ideas.
 */
@ObjectType()
@Entity({ name: 'votes' })
@Unique(['user', 'idea'])
export class Vote {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field(() => User)
  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Field(() => Idea)
  @ManyToOne(() => Idea, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idea_id' })
  idea: Idea;

  @Field()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}