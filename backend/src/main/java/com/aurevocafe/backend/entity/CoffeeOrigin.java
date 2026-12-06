package com.aurevocafe.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "coffee_origins")
public class CoffeeOrigin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 140)
    private String slug;

    @Column(nullable = false, length = 100)
    private String country;

    @Column(name = "macro_region", nullable = false, length = 80)
    private String macroRegion;

    @Column(name = "growing_region", nullable = false, length = 140)
    private String growingRegion;

    @Column(name = "local_name", length = 160)
    private String localName;

    @Column(columnDefinition = "TEXT")
    private String aliases;

    @Column(nullable = false, length = 100)
    private String species;

    @Column(name = "processing_methods", nullable = false, length = 220)
    private String processingMethods;

    @Column(name = "elevation_masl", length = 80)
    private String elevationMasl;

    @Column(name = "origin_story", nullable = false, columnDefinition = "TEXT")
    private String originStory;

    @Column(name = "image_url", length = 255)
    private String imageUrl;

    @Column(name = "image_alt", length = 300)
    private String imageAlt;

    @Column(name = "image_caption", length = 240)
    private String imageCaption;

    @Column(name = "image_source", length = 350)
    private String imageSource;

    @Column(name = "source_name", nullable = false, length = 220)
    private String sourceName;

    @Column(name = "source_url", nullable = false, length = 350)
    private String sourceUrl;

    @Column(name = "verified_date", nullable = false)
    private LocalDate verifiedDate;

    @Column(name = "ico_member", nullable = false)
    private Boolean icoMember = true;

    @ManyToMany
    @JoinTable(
        name = "origin_varieties",
        joinColumns = @JoinColumn(name = "origin_id"),
        inverseJoinColumns = @JoinColumn(name = "variety_id")
    )
    private Set<CoffeeVariety> varieties = new LinkedHashSet<>();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getMacroRegion() { return macroRegion; }
    public void setMacroRegion(String macroRegion) { this.macroRegion = macroRegion; }

    public String getGrowingRegion() { return growingRegion; }
    public void setGrowingRegion(String growingRegion) { this.growingRegion = growingRegion; }

    public String getLocalName() { return localName; }
    public void setLocalName(String localName) { this.localName = localName; }

    public String getAliases() { return aliases; }
    public void setAliases(String aliases) { this.aliases = aliases; }

    public String getSpecies() { return species; }
    public void setSpecies(String species) { this.species = species; }

    public String getProcessingMethods() { return processingMethods; }
    public void setProcessingMethods(String processingMethods) { this.processingMethods = processingMethods; }

    public String getElevationMasl() { return elevationMasl; }
    public void setElevationMasl(String elevationMasl) { this.elevationMasl = elevationMasl; }

    public String getOriginStory() { return originStory; }
    public void setOriginStory(String originStory) { this.originStory = originStory; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getImageAlt() { return imageAlt; }
    public void setImageAlt(String imageAlt) { this.imageAlt = imageAlt; }

    public String getImageCaption() { return imageCaption; }
    public void setImageCaption(String imageCaption) { this.imageCaption = imageCaption; }

    public String getImageSource() { return imageSource; }
    public void setImageSource(String imageSource) { this.imageSource = imageSource; }

    public String getSourceName() { return sourceName; }
    public void setSourceName(String sourceName) { this.sourceName = sourceName; }

    public String getSourceUrl() { return sourceUrl; }
    public void setSourceUrl(String sourceUrl) { this.sourceUrl = sourceUrl; }

    public LocalDate getVerifiedDate() { return verifiedDate; }
    public void setVerifiedDate(LocalDate verifiedDate) { this.verifiedDate = verifiedDate; }

    public Boolean getIcoMember() { return icoMember; }
    public void setIcoMember(Boolean icoMember) { this.icoMember = icoMember; }

    public Set<CoffeeVariety> getVarieties() { return varieties; }
    public void setVarieties(Set<CoffeeVariety> varieties) { this.varieties = varieties; }
}
