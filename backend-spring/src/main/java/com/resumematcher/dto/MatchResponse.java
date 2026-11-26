package com.resumematcher.dto;

import java.util.List;

public class MatchResponse {
    private Integer match_score;
    private List<String> matched_skills;
    private List<String> missing_skills;
    private List<String> skills_found;

    // Constructors
    public MatchResponse() {
    }

    public MatchResponse(Integer match_score, List<String> matched_skills, 
                         List<String> missing_skills, List<String> skills_found) {
        this.match_score = match_score;
        this.matched_skills = matched_skills;
        this.missing_skills = missing_skills;
        this.skills_found = skills_found;
    }

    // Getters and Setters
    public Integer getMatch_score() {
        return match_score;
    }

    public void setMatch_score(Integer match_score) {
        this.match_score = match_score;
    }

    public List<String> getMatched_skills() {
        return matched_skills;
    }

    public void setMatched_skills(List<String> matched_skills) {
        this.matched_skills = matched_skills;
    }

    public List<String> getMissing_skills() {
        return missing_skills;
    }

    public void setMissing_skills(List<String> missing_skills) {
        this.missing_skills = missing_skills;
    }

    public List<String> getSkills_found() {
        return skills_found;
    }

    public void setSkills_found(List<String> skills_found) {
        this.skills_found = skills_found;
    }
}
