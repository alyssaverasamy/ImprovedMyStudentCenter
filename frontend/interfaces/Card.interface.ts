import { Href } from "expo-router";

export interface Card {
  title: string;
  description: string;
  detailedDescription?: string;
  link: Href;
  color: string;
  icon: any;
}