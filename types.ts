import React from 'react';

export interface DomainResult {
  domain: string;
  available: boolean;
  price?: string;
}

export interface SuggestionResult {
  brand: string;
  suggestions: DomainResult[];
}

export enum SearchType {
  DOMAIN = 'DOMAIN',
  KEYWORD = 'KEYWORD'
}

export interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}