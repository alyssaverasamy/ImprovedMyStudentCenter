import { Href } from "expo-router";

export interface Card {
  title: string;
  description: string;
  link: Href;
  color: string;
  icon: any;
}