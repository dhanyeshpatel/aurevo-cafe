package com.aurevocafe.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "coffee_varieties")
public class CoffeeVariety {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 120)
    private String slug;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 60)
    private String species;

    @Column(length = 220)
    private String lineage;

    @Column(columnDefinition = "TEXT")
    private String aliases;

    @Column(name = "wcr_verified", nullable = false)
    private Boolean wcrVerified = true;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String notes;

    @Column(name = "source_name", nullable = false, length = 180)
    private String sourceName;

    @Column(name = "source_url", nullable = false, length = 350)
    private String sourceUrl;

    @Column(name = "verified_date", nullable = false)
    private LocalDate verifiedDate;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSpecies() { return species; }
    public void setSpecies(String species) { this.species = species; }

    public String getLineage() { return lineage; }
    public void setLineage(String lineage) { this.lineage = lineage; }

    public String getAliases() { return aliases; }
    public void setAliases(String aliases) { this.aliases = aliases; }

    public Boolean getWcrVerified() { return wcrVerified; }
    public void setWcrVerified(Boolean wcrVerified) { this.wcrVerified = wcrVerified; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getSourceName() { return sourceName; }
    public void setSourceName(String sourceName) { this.sourceName = sourceName; }

    public String getSourceUrl() { return sourceUrl; }
    public void setSourceUrl(String sourceUrl) { this.sourceUrl = sourceUrl; }

    public LocalDate getVerifiedDate() { return verifiedDate; }
    public void setVerifiedDate(LocalDate verifiedDate) { this.verifiedDate = verifiedDate; }
}
