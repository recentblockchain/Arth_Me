// ============================================================
// ArthHire AI — Domain types
// ============================================================

export type Discipline =
  | "Computer Science"
  | "Information Technology"
  | "Artificial Intelligence"
  | "Cybersecurity"
  | "Software Engineering"
  | "Data Science"
  | "Cloud Computing"
  | "Blockchain"
  | "Quantum Computing"
  | "Human-Centered Computing"
  | "Information Systems"
  | "Digital Health Informatics"
  | "Computer Engineering";

export type FacultyTrack =
  | "Tenure-Track Faculty"
  | "Tenured Faculty"
  | "Research Faculty"
  | "Teaching Faculty"
  | "Department Chair"
  | "Postdoctoral Researcher"
  | "Research Scientist"
  | "Academic Administrator";

export type OrgType =
  | "University"
  | "College"
  | "Research Center"
  | "Government Lab"
  | "Industry Research Lab";

export type UserRole = "candidate" | "employer" | "community" | "admin";

export interface Job {
  id: string;
  title: string;
  orgId: string;
  orgName: string;
  track: FacultyTrack;
  disciplines: Discipline[];
  country: string;
  city: string;
  remote: "On-site" | "Hybrid" | "Remote";
  salaryMin: number;
  salaryMax: number;
  visaSponsorship: boolean;
  postedAt: string; // ISO date
  deadline: string; // ISO date
  summary: string;
  responsibilities: string[];
  requirements: string[];
  startupPackage: number; // USD
  tags: string[];
  applicants: number;
  featured?: boolean;
}

export interface Organization {
  id: string;
  name: string;
  type: OrgType;
  country: string;
  city: string;
  logoColor: string; // tailwind-friendly accent
  founded: number;
  ranking: number;
  facultyCount: number;
  disciplines: Discipline[];
  about: string;
  cultureScore: number; // 0-100
  satisfactionIndex: number; // 0-100
  retentionRisk: number; // 0-100 (lower better)
  trustScore: number; // 0-100
  research: {
    publications: number;
    citations: number;
    activeGrants: number;
    grantFunding: number; // USD millions
    hIndexMedian: number;
  };
}

export interface Credential {
  id: string;
  type:
    | "PhD Degree"
    | "Publication"
    | "Patent"
    | "Certification"
    | "Grant"
    | "Award";
  title: string;
  issuer: string;
  year: number;
  status: "verified" | "pending" | "minting";
  chain: "Polygon" | "Ethereum" | "Hyperledger Fabric";
  txHash: string;
  tokenId: string;
}

export interface CandidateProfile {
  id: string;
  name: string;
  headline: string;
  discipline: Discipline;
  institution: string;
  location: string;
  walletAddress: string;
  metrics: {
    publications: number;
    citations: number;
    hIndex: number;
    grantsUsd: number; // millions
    teachingYears: number;
    industryYears: number;
  };
  researchInterests: Discipline[];
  reputation: {
    research: number;
    teaching: number;
    community: number;
    hiringTransparency: number;
  };
  credentials: Credential[];
}

export interface Review {
  id: string;
  orgId: string;
  role: string;
  status: "Current Employee" | "Former Employee" | "Student" | "Alumni";
  rating: number; // 1-5
  title: string;
  pros: string;
  cons: string;
  date: string;
  verifiedFaculty: boolean;
  helpful: number;
  ratings: {
    researchSupport: number;
    workLife: number;
    leadership: number;
    diversity: number;
    tenureClarity: number;
  };
}

export interface ForumThread {
  id: string;
  category: string;
  title: string;
  author: string;
  verified: boolean;
  upvotes: number;
  replies: number;
  excerpt: string;
  createdAt: string;
  tags: string[];
}

export interface Proposal {
  id: string;
  title: string;
  category: "Policy" | "Verification" | "Community" | "Roadmap";
  summary: string;
  status: "Active" | "Passed" | "Rejected" | "Queued";
  votesFor: number;
  votesAgainst: number;
  quorum: number;
  endsAt: string;
  proposer: string;
}

export interface MatchScore {
  jobId: string;
  overall: number;
  research: number;
  teaching: number;
  funding: number;
  collaboration: number;
  rationale: string[];
}
